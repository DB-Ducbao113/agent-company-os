const MAX_LAYERS=12;
const MAX_BINDINGS=8;
const positioned=new Set(['absolute','fixed','sticky']);
const imageTags=new Set(['img','image','svg']);
const effects=['opacity','transform','mix-blend-mode','isolation','overflow-x','overflow-y','filter','clip-path'];
const paint=['background-color','background-image','background-position-x','background-position-y','background-size',
  'mask-image','box-shadow','border-top-width','border-top-style','border-top-color','border-top-left-radius',...effects];
const placement=['position','top','right','bottom','left','z-index'];
const safeId=value=>typeof value==='string'&&/^[\w-]{1,100}$/.test(value);
const hasValue=value=>typeof value==='string'&&value!==''&&value!=='none';
const styleOf=node=>node?.styles??node?.style??{};
const containsResource=value=>/(?:url\s*\(|rl-asset:|data:|https?:)/i.test(value);
const asData=value=>JSON.stringify(value).replace(/[<>`\u2028\u2029]/g,
  char=>'\\u'+char.charCodeAt(0).toString(16).padStart(4,'0'));

function rectOf(rect) {
  const fields=['x','y','width','height'];
  return fields.every(field=>Number.isFinite(rect?.[field]))
    ?Object.fromEntries(fields.map(field=>[field,rect[field]])):null;
}

function filename(value) {
  if(typeof value!=='string'||!/^https?:\/\//i.test(value))return null;
  try {
    const name=new URL(value).pathname.split('/').at(-1);
    return /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,123}$/.test(name)?name:null;
  } catch {
    return null;
  }
}

function assetEvidence(asset) {
  return {assetId:asset.id,filename:filename(asset.url),resourceId:asset.resourceId??null,
    exportPath:asset.exportPath??null,status:asset.exportPath?'exported':asset.exportReason?'rejected':asset.status??'unknown',
    reason:asset.exportReason??asset.reason??null};
}

function visualStyles(styles) {
  return Object.fromEntries([...placement,...paint].flatMap(key=>{
    const value=styles[key];
    if(typeof value!=='string'||!value||value.length>512)return [];
    return [[key,containsResource(value)?'See asset bindings':value]];
  }));
}

export function captureAppearance(record,assets) {
  const nodes=record.nodes??[];
  const byId=new Map(nodes.map(node=>[node.id,node]));
  const byAssetId=new Map(assets.map(asset=>[asset.id,asset]));
  const layers=[];
  let omittedLayers=0;

  function add(node,pseudo,styles,assetIds,parent) {
    if(layers.length===MAX_LAYERS) {
      omittedLayers++;
      return;
    }
    const bounds=pseudo?null:rectOf(node.rect);
    const selection=record.selection?.rect;
    const selectionOffset=bounds&&Number.isFinite(selection?.x)&&Number.isFinite(selection?.y)
      ?{x:bounds.x-selection.x,y:bounds.y-selection.y}:null;
    const bindings=[...new Set(assetIds)].map(id=>byAssetId.get(id)).filter(Boolean);
    const placementContext=parent?visualStyles(styleOf(parent)):null;
    layers.push({nodeId:node.id,parentId:parent?.id??null,tag:node.tag,pseudo,bounds,selectionOffset,
      styles:visualStyles(styles),parentStyles:placementContext,assets:bindings.slice(0,MAX_BINDINGS).map(assetEvidence),
      omittedAssets:Math.max(0,bindings.length-MAX_BINDINGS)});
  }

  for(const node of nodes) {
    if(!safeId(node.id)||typeof node.tag!=='string'||!(/^[a-z][a-z0-9-]{0,63}$/i).test(node.tag))continue;
    const parent=byId.get(node.parentId);
    const styles=styleOf(node);
    const assetIds=node.assetIds??[];
    const image=imageTags.has(node.tag)&&[styles,styleOf(parent)].some(style=>positioned.has(style.position));
    if(hasValue(styles['background-image'])||hasValue(styles['mask-image'])||image)add(node,null,styles,assetIds,parent);
    for(const name of ['before','after']) {
      const pseudo=node.pseudos?.[name]?.styles??node.pseudo?.[`::${name}`];
      if(!pseudo)continue;
      const border=Number.parseFloat(pseudo['border-top-width'])>0&&hasValue(pseudo['border-top-style']);
      if(hasValue(pseudo['background-image'])||hasValue(pseudo['mask-image'])||
         positioned.has(pseudo.position)&&(border||hasValue(pseudo['box-shadow']))) {
        const ids=[...JSON.stringify(pseudo).matchAll(/rl-asset:([a-zA-Z0-9_-]+)/g)].map(match=>match[1]);
        add(node,`::${name}`,pseudo,ids,parent);
      }
    }
  }
  return {schemaVersion:1,layers,omittedLayers};
}

export function appearanceBrief(appearance) {
  return ['## Visual appearance to review', '',
    'Compare the painted background, positioned images, related pseudo-elements and overlap against `reference.png` at the captured viewport. Check these even when element sizes and text match.',
    'Offsets and stacking properties are recorded CSS evidence. Use the PNG to verify what is visible. A pseudo-element has CSS measurements; its own bounding rectangle was not recorded.', '',
    ...(appearance.layers.length?appearance.layers.flatMap(layer=>[
      `- ${layer.nodeId}${layer.pseudo??''} \`<${layer.tag}>\`${layer.parentId?` under ${layer.parentId}`:''}:`,
      `  ${asData(layer)}`
    ]):['No matching visual layers in the recorded nodes.']),
    ...(appearance.omittedLayers?[`Additional matching layers omitted: ${appearance.omittedLayers}. See \`capture.json\`.`]:[]), ''];
}
