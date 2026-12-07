const errors = {
  ANALYSIS_BUSY: 'Tab này đang có lượt quét. Thử lại khi lượt quét hoàn tất.',
  ANALYSIS_THROTTLED: 'Hãy đợi vài giây rồi quét lại.',
  AUDIT_IN_USE: 'Một phiên quan sát hoặc bản phân tích khác đang dùng bản lưu này.',
  AUDIT_RECORD_NOT_FOUND: 'Bản phân tích đã lưu không còn trong lịch sử.',
  AUDIT_RESULT_EXPIRED: 'Chưa có kết quả tạm cho tab này. Hãy quét lại từ tab nguồn.',
  JOB_INTERRUPTED: 'Lượt xử lý đã dừng. Hãy thực hiện lại thao tác.',
  OPERATION_NOT_READY: 'Không thể bắt đầu trên tab này. Hãy giữ tab nguồn ở phía trước và thử lại.',
  PERMISSION_DENIED: 'Chrome chưa cấp quyền đọc tab nguồn.',
  PERMISSION_REVOKED: 'Chrome đã thu hồi quyền đọc tab nguồn.',
  STALE_DOCUMENT: 'Tab nguồn đã đổi trang. Hãy quét lại từ trang hiện tại.',
  STORAGE_LIMIT: 'Bộ nhớ phân tích đã đầy. Hãy dọn bớt bản lưu trước khi thử lại.'
};

export function auditError(code) {
  return errors[code] ?? 'Không thể hoàn tất thao tác. Hãy thử lại.';
}

export async function requestAudit(type, payload) {
  const response = await chrome.runtime.sendMessage({protocolVersion:1, requestId:crypto.randomUUID(), type, payload});
  if (response?.ok) return response.data;
  const code = response?.error?.code;
  throw Object.assign(new Error(auditError(code)), {code});
}
