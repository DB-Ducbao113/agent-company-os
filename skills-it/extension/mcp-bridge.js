const HOST = 'com.rebuildlens.capture';
const CHUNK_SIZE = 512 * 1024;

function base64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

function request(port, message) {
  return new Promise((resolve, reject) => {
    const onMessage = reply => finish(reply?.ok ? null : new Error(reply?.error || 'Phản hồi không hợp lệ.'), reply);
    const onDisconnect = () => {
      const detail = chrome.runtime.lastError?.message;
      finish(new Error(detail || 'Cầu nối đã ngắt kết nối.'));
    };
    const timer = setTimeout(() => finish(new Error('Cầu nối không phản hồi.')), 20000);
    function finish(error, reply) {
      clearTimeout(timer);
      port.onMessage.removeListener(onMessage);
      port.onDisconnect.removeListener(onDisconnect);
      if (error) reject(error);
      else resolve(reply);
    }
    port.onMessage.addListener(onMessage);
    port.onDisconnect.addListener(onDisconnect);
    try { port.postMessage(message); }
    catch (error) { finish(error); }
  });
}

async function sendCaptureToMcp(captureId, blob) {
  const port = chrome.runtime.connectNative(HOST);
  try {
    const ready = await request(port, {type: 'start', version: 1, captureId, size: blob.size});
    if (ready.received !== 0) throw new Error('Cầu nối báo sai vị trí bắt đầu.');
    for (let offset = 0; offset < blob.size; offset += CHUNK_SIZE) {
      const bytes = new Uint8Array(await blob.slice(offset, offset + CHUNK_SIZE).arrayBuffer());
      const reply = await request(port, {type: 'chunk', offset, data: base64(bytes)});
      if (reply.received !== offset + bytes.length) throw new Error('Cầu nối chưa nhận đủ bản chụp.');
    }
    const stored = await request(port, {type: 'finish'});
    if (stored.captureId !== captureId) throw new Error('Mã bản chụp do cầu nối trả về không khớp.');
    return stored;
  } finally {
    port.disconnect();
  }
}

if (location.pathname === '/mcp-bridge.html' && window.parent !== window) {
  window.addEventListener('message', async event => {
    const [reply] = event.ports;
    if (event.source !== window.parent || event.origin !== location.origin || !reply) return;
    try {
      const {captureId, blob} = event.data;
      if (typeof captureId !== 'string' || !(blob instanceof Blob)) throw new Error('Bản chụp không hợp lệ.');
      const result = await sendCaptureToMcp(captureId, blob);
      reply.postMessage({ok: true, ...result});
    } catch (error) {
      reply.postMessage({ok: false, error: error.message || String(error)});
    } finally {
      reply.close();
    }
  });
}

export async function sendFromPanel(captureId, blob) {
  // Chrome binds the native API when an extension document opens with the permission already granted.
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.src = chrome.runtime.getURL('mcp-bridge.html');
  const channel = new MessageChannel();
  try {
    return await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Cầu nối không phản hồi.')), 180000);
      const settle = (error, value) => {
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(value);
      };
      frame.addEventListener('load', () => {
        try { frame.contentWindow.postMessage({captureId, blob}, location.origin, [channel.port2]); }
        catch (error) { settle(error); }
      }, {once: true});
      frame.addEventListener('error', () => settle(new Error('Không mở được cầu nối.')), {once: true});
      channel.port1.onmessage = ({data}) => settle(data?.ok ? null : new Error(data?.error || 'Cầu nối không phản hồi.'), data);
      document.body.append(frame);
    });
  } finally {
    channel.port1.close();
    frame.remove();
  }
}
