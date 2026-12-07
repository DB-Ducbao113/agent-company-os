export const RULE_VERSION = 'local-rebuild-v1';

const RULE_ORDER = ['LAYOUT-01','VIDEO-01','ANIM-01','DEPTH-01','UNKNOWN-01'];

function ruleFor(finding, facts) {
  const value = property => facts.find(fact => fact.property === property)?.value;
  const layout = value('layout');
  const rect = value('borderBox');
  if (finding.kind === 'layout' && rect && /^(inline-)?(flex|grid)$/.test(layout?.display)) {
    return {
      ruleId:'LAYOUT-01', technique:layout.display.includes('grid') ? 'CSS Grid' : 'Flexbox',
      summary:'Dùng kiểu bố cục đã đo cho vùng này.',
      parameters:{display:layout.display, width:rect.width, height:rect.height, columnGap:layout.columnGap,
        rowGap:layout.rowGap, flexDirection:layout.flexDirection, columnTracksPx:layout.columnTracksPx},
      missingInputs:['Các điểm chuyển bố cục ở kích thước màn hình khác.'],
      validationSteps:['So sánh chiều rộng, chiều cao và khoảng cách ở cùng khung nhìn.']
    };
  }

  const video = value('videoMetadata');
  if (finding.kind === 'media' && video?.dimensionsLabel && video.dimensionsLabel !== 'unknown') {
    return {
      ruleId:'VIDEO-01', technique:'Video HTML và khung cắt',
      summary:'Dùng khung video với cách đặt ảnh đã đo.',
      parameters:{intrinsicWidth:video.intrinsicWidth, intrinsicHeight:video.intrinsicHeight,
        objectFit:video.display?.objectFit ?? null, objectPosition:video.display?.objectPosition ?? null},
      missingInputs:['Tệp video được phép dùng.'],
      validationSteps:['Đối chiếu tỷ lệ và phần nội dung bị cắt ở cùng kích thước hiển thị.']
    };
  }

  const animation = value('animations')?.find?.(record => record.keyframes?.length > 0);
  if (finding.kind === 'motion' && animation) {
    return {
      ruleId:'ANIM-01', technique:animation.source === 'waapi' ? 'Web Animations API' : 'CSS animation',
      summary:'Dựng chuyển động từ keyframe và timing trình duyệt cung cấp.',
      parameters:{source:animation.source, duration:animation.declared.duration, direction:animation.declared.direction,
        iterations:animation.declared.iterations, easing:animation.declared.easing},
      missingInputs:['Thao tác người dùng khởi phát hoặc dừng chuyển động.'],
      validationSteps:['So các mốc keyframe và thời lượng ở cùng trạng thái.']
    };
  }

  const depth = value('cssDepth');
  if (finding.kind === 'depth' && depth && (depth.perspective !== 'none' || depth.transformStyle === 'preserve-3d')) {
    return {
      ruleId:'DEPTH-01', technique:'CSS perspective và transform',
      summary:'Dùng các thuộc tính chiều sâu CSS đã ghi nhận.',
      parameters:{perspective:depth.perspective, transformStyle:depth.transformStyle,
        transformOrigin:depth.transformOrigin, backfaceVisibility:depth.backfaceVisibility},
      missingInputs:['Hình ảnh hoặc chuyển động của vùng ở các góc cần đối chiếu.'],
      validationSteps:['So sánh một trạng thái tĩnh trước khi kiểm tra tác động của tương tác.']
    };
  }

  const canvas = value('backingSize');
  if ((finding.kind === 'depth' && canvas) || (finding.kind === 'media' && video?.dimensionsLabel === 'unknown')) {
    return {
      ruleId:'UNKNOWN-01', technique:'Kiểm tra bằng chứng nguồn',
      summary:canvas ? 'Xác minh nội dung và hành vi trong vùng canvas.' : 'Chờ metadata video xuất hiện trong phiên sử dụng.',
      parameters:canvas ? {backingWidth:canvas.backingWidth, backingHeight:canvas.backingHeight, renderer:null}
        : {intrinsicWidth:null, intrinsicHeight:null},
      missingInputs:canvas ? ['Loại renderer và phản hồi khi người dùng thao tác.'] : ['Kích thước video do trình duyệt báo.'],
      validationSteps:canvas ? ['Ghi một trạng thái ban đầu và một trạng thái sau thao tác đã chọn.']
        : ['Đọc videoWidth và videoHeight sau khi trang tự tải metadata.']
    };
  }
  return null;
}

export function rebuildRecommendations(analysis) {
  const byId = new Map(analysis.evidence.map(item => [item.id,item]));
  const candidates = new Map();
  for (const finding of analysis.findings) {
    if (finding.tier !== 'measured' && finding.tier !== 'unknown') continue;
    const facts = finding.evidenceRefs.filter(ref => ref.source === 'self').map(ref => byId.get(ref.evidenceId)).filter(Boolean);
    const rule = ruleFor(finding, facts);
    if (!rule) continue;
    const key = JSON.stringify([finding.regionId,rule.ruleId]);
    if (!candidates.has(key)) candidates.set(key, {...rule, regionId:finding.regionId, findingIds:[finding.id]});
  }
  return [...candidates.values()]
    .sort((a,b) => RULE_ORDER.indexOf(a.ruleId) - RULE_ORDER.indexOf(b.ruleId))
    .map((rule,index) => ({...rule, id:'recommendation_' + (index + 1), ruleVersion:RULE_VERSION, assumptions:[], alternatives:[]}));
}
