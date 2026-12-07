import {buildGroupPack} from './group-pack.js';

export function mountGroupExport(root, group, signal) {
  const form = root.querySelector('form');
  const fieldset = form.querySelector('fieldset');
  const options = form.querySelector('.group-export-options');
  const coverage = form.querySelector('.group-export-coverage');
  const status = form.querySelector('.group-export-status');
  const save = form.querySelector('button[type=submit]');
  const cancel = form.querySelector('.group-export-cancel');
  let task = null;

  function message(text, error = false) {
    status.textContent = text;
    status.dataset.kind = error ? 'error' : '';
    status.hidden = !text;
  }
  const choices = group.variants.map(variant => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    const {width, height} = variant.viewport;
    const text = document.createElement('span');
    text.textContent = `${variant.label} · ${width} × ${height} CSS px · ${variant.stateLabel} · ${variant.required ? 'Bắt buộc' : 'Tùy chọn'}`;
    label.append(checkbox, text);
    return {variant, label, checkbox};
  });

  function refresh() {
    const selected = choices.filter(({checkbox}) => checkbox.checked).length;
    const omitted = choices.filter(({variant, checkbox}) => variant.required && !checkbox.checked).length;
    coverage.textContent = `Chọn ${selected}/${choices.length} mục · Bỏ ${omitted} mục bắt buộc`;
    save.disabled = Boolean(task) || !selected;
    fieldset.disabled = Boolean(task);
    cancel.hidden = !task;
  }

  root.open = false;
  options.replaceChildren(...choices.map(({label}) => label));
  message('');
  refresh();
  form.addEventListener('change', () => { message(''); refresh(); }, {signal});
  cancel.addEventListener('click', () => task?.abort(), {signal});
  signal.addEventListener('abort', () => task?.abort(), {once:true});
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (save.disabled) return;
    const route = location.hash;
    const selected = choices.filter(({checkbox}) => checkbox.checked).map(({variant}) => variant.id);
    task = new AbortController();
    refresh();
    try {
      const pack = await buildGroupPack(group.id, group.revision, selected, {
        signal:task.signal, onProgress:(done, total) => {
          message(done === total ? 'Đang đóng gói ZIP…' : `Đang xác minh nguồn (${done}/${total})…`);
        }
      });
      if (signal.aborted || task.signal.aborted || location.hash !== route) return;
      const url = URL.createObjectURL(pack.blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = pack.name;
      root.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      message(`Đã tạo ZIP phiên bản ${group.revision}.`);
    } catch (error) {
      if (!signal.aborted)
        message(task.signal.aborted ? 'Đã hủy xuất ZIP.' : error.message, !task.signal.aborted);
    } finally {
      task = null;
      if (!signal.aborted) refresh();
    }
  }, {signal});
}
