const groups=[
  ['layout','display position top right bottom left z-index inset-inline-start inset-inline-end inset-block-start inset-block-end float clear writing-mode direction order flex-direction flex-wrap flex-grow flex-shrink flex-basis justify-content justify-items justify-self align-content align-items align-self gap row-gap column-gap grid-template-columns grid-template-rows grid-template-areas grid-auto-flow grid-auto-columns grid-auto-rows grid-column-start grid-column-end grid-row-start grid-row-end column-count column-width'],
  ['box','box-sizing width height min-width max-width min-height max-height inline-size block-size min-inline-size max-inline-size min-block-size max-block-size aspect-ratio margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left overflow overflow-x overflow-y overflow-clip-margin scrollbar-gutter scroll-snap-type visibility content-visibility contain'],
  ['type','font-family font-size font-weight font-style font-stretch font-kerning font-feature-settings font-variation-settings font-optical-sizing font-variant-numeric line-height letter-spacing word-spacing text-align text-align-last text-indent text-transform text-decoration-line text-decoration-color text-decoration-style text-decoration-thickness text-underline-offset white-space overflow-wrap word-break text-wrap-mode text-wrap-style vertical-align text-overflow -webkit-line-clamp list-style-type list-style-position color tab-size'],
  ['paint','background-color background-image background-size background-position-x background-position-y background-repeat background-origin background-clip background-attachment opacity box-shadow text-shadow mix-blend-mode isolation outline-color outline-style outline-width outline-offset accent-color color-scheme'],
  ['borders','border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-right-radius border-bottom-left-radius border-collapse border-spacing'],
  ['compositing','object-fit object-position image-rendering transform transform-origin transform-style translate rotate scale perspective perspective-origin backface-visibility filter backdrop-filter clip-path mask-image mask-position mask-size'],
  ['vector','fill fill-opacity fill-rule stroke stroke-opacity stroke-width stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit vector-effect paint-order dominant-baseline text-anchor'],
  ['motion','animation-name animation-duration animation-delay animation-iteration-count animation-direction animation-timing-function animation-fill-mode animation-play-state transition-property transition-duration transition-delay transition-timing-function']
].map(([name,properties])=>[name,properties.split(' ')]);

const number=value=>Number.isFinite(value)?String(value):'—';
const identifier=value=>/^[a-zA-Z0-9_-]{1,100}$/.test(typeof value==='string'?value:'')?value:'—';
const tag=value=>/^[a-z][a-z0-9-]{0,63}$/i.test(typeof value==='string'?value:'')?value:'element';
const size=rect=>`${number(rect?.width)} × ${number(rect?.height)}`;
const point=rect=>`${number(rect?.x)}, ${number(rect?.y)}`;
const relative=(rect,origin)=>origin?point({x:rect?.x-origin.x,y:rect?.y-origin.y}):'—';
const json=value=>JSON.stringify(value).replace(/[<>`\u2028\u2029]/g,
  char=>'\\u'+char.charCodeAt(0).toString(16).padStart(4,'0'));

function measuredStyles(styles,properties) {
  return Object.fromEntries(properties.flatMap(property=>{
    const value=styles?.[property];
    // Resource-bearing values are listed in capture.json and assets.json.
    return typeof value==='string'&&value&&!/(?:url\s*\(|rl-asset:|data:|https?:)/i.test(value)
      ?[[property,value]]:[];
  }));
}

export function rebuildMeasurements(record,assets) {
  const nodes=record.nodes??[], selection=record.selection?.rect, viewport=record.viewport;
  const parents=new Map(nodes.map(node=>[node.id,node.rect]));
  const styleSets=new Map();
  function register(styles) {
    return groups.flatMap(([name,properties])=>{
      const values=measuredStyles(styles,properties);
      if(!Object.keys(values).length)return [];
      const data=json(values), key=`${name}:${data}`;
      if(!styleSets.has(key))styleSets.set(key,{id:`S${styleSets.size+1}`,name,data});
      return [styleSets.get(key).id];
    }).join(', ')||'—';
  }
  const rows=nodes.map(node=>{
    const id=identifier(node.id), parent=node.parentId==null?'—':identifier(node.parentId);
    const styles=register(node.styles??node.style);
    const pseudoStyles=['before','after','marker'].flatMap(name=>{
      const pseudo=node.pseudos?.[name]?.styles??node.pseudo?.[`::${name}`];
      return pseudo?[`::${name} ${register(pseudo)}`]:[];
    }).join(' / ')||'—';
    const details=[];
    if(node.scroll)details.push(`scroll offset ${number(node.scroll.left)}, ${number(node.scroll.top)} and extent ${size(node.scroll)}`);
    if(node.image)details.push(`image intrinsic ${number(node.image.naturalWidth)} × ${number(node.image.naturalHeight)} px`);
    if(node.canvasCaptured)details.push('canvas image recorded');
    if(node.shadowRootDetected)details.push('open Shadow DOM observed');
    const assetIds=(node.assetIds??[]).map(identifier).filter(value=>value!=='—');
    if(assetIds.length)details.push(`assets ${assetIds.join(', ')}`);
    return `| ${id} \`<${tag(node.tag)}>\` | ${parent} | ${size(node.rect)} | ${point(node.rect)} | ${relative(node.rect,selection)} | ${relative(node.rect,parents.get(node.parentId))} | ${styles} | ${pseudoStyles} | ${details.join(' · ')||'—'} |`;
  });
  const ancestors=(record.ancestors??[]).map((ancestor,index)=>{
    const styles=register({display:ancestor.display,position:ancestor.position,transform:ancestor.transform,opacity:ancestor.opacity,
      overflow:ancestor.overflow,'background-color':ancestor.backgroundColor,
      'grid-template-columns':ancestor.gridTemplateColumns,gap:ancestor.gap});
    return `| ${index+1} \`<${tag(ancestor.tag)}>\` | ${size(ancestor.rect)} | ${point(ancestor.rect)} | ${styles} |`;
  });
  const assetRows=assets.map(asset=>{
    const path=typeof asset.exportPath==='string'&&/^assets\/[a-f0-9]{64}\.[a-z0-9]+$/.test(asset.exportPath)
      ?`\`${asset.exportPath}\``:'No verified file';
    return `| ${identifier(asset.id)} | ${identifier(asset.kind)} | ${path} | ${number(asset.bytes)} | `+
      `${(asset.nodeIds??[]).map(identifier).join(', ')||'—'} | ${(asset.fontFaceIndexes??[]).map(number).join(', ')||'—'} |`;
  });
  const screenshot=record.screenshot, clip=screenshot?.clipCss, visual=viewport?.visualViewport;
  const environment=record.environment;
  return [
    '## Measured layout and capture coordinates', '',
    `- Selection \`<${tag(record.selection?.tag)}>\` is **${size(selection)} CSS px** at viewport (${point(selection)}).`,
    `- Layout viewport ${size(viewport)} CSS px, scroll (${number(viewport?.scrollX)}, ${number(viewport?.scrollY)}), DPR ${number(viewport?.dpr)}, tab zoom ${number(environment?.zoomFactor)}.`,
    ...(visual?[`- Visual viewport ${size(visual)} CSS px, offset (${number(visual.offsetLeft)}, ${number(visual.offsetTop)}), scale ${number(visual.scale)}.`]:[]),
    ...(clip?[`- PNG clip starts at viewport (${point(clip)}) and covers ${size(clip)} CSS px. Bitmap scale is ${number(screenshot.scaleX)} × ${number(screenshot.scaleY)}.`]:[]),
    `- Offline replay stage ${size(record.replay)} CSS px.`, '',
    'Reproduce the measured viewport and state first. Build the parent-child hierarchy using the recorded layout rules. Use bounding boxes as visual verification targets and use CSS width, height and box-sizing together for sizing. Parent-relative positions are differences between measured viewport rectangles. Transforms, scrolling and clipping can affect those rectangles.', '',
    `### Element measurements (${nodes.length} captured elements)`, '',
    'Positions and box sizes in this table are CSS pixels. IDs match `capture.json`. Use the corresponding text, attributes, complete CSS and pseudo content there as source data.', '',
    ...(rows.length?[
      '| Node | Parent | Bounding width × height | Viewport x, y | Selection-relative x, y | Parent-relative x, y | CSS sets | Pseudo-element CSS | Other measurements |',
      '|---|---|---|---|---|---|---|---|---|', ...rows, ''
    ]:['No per-element measurements were recorded.', '']),
    ...(ancestors.length?['### Ancestor context (nearest first)', '',
      '| Ancestor | Bounding width × height | Viewport x, y | CSS sets |', '|---|---|---|---|', ...ancestors, '']:[]),
    '### Captured CSS sets', '',
    'Shared IDs reuse identical recorded property sets. Values are computed CSS evidence. Look up resource URLs, source attributes and properties outside these sets in `capture.json` and `assets.json`.', '',
    ...[...styleSets.values()].flatMap(({id,name,data})=>[`#### ${id} · ${name}`, '', '```json', data, '```', '']),
    ...(assetRows.length?['### Asset bindings', '', '| Asset ID | Kind | Exported path | Bytes | Element IDs | Font face indexes |',
      '|---|---|---|---|---|---|', ...assetRows,'']:[]),
    '### Verification order', '',
    '1. Verify the section and parent sizes, child offsets, grid tracks or flex gaps and clipping at the recorded viewport.',
    '2. Verify padding, borders, type metrics, image crops, shadows and pseudo-elements against reference.png.',
    '3. Compare each recorded viewport and state independently. Record missing assets and mark any CSS or behavior inferred from the image.', ''
  ];
}
