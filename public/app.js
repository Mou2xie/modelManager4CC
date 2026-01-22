class ModelManager {
  constructor() {
    this.config = null;
    this.init();
  }

  /**
   * 初始化
   */
  async init() {
    try {
      await this.loadConfig();
      this.bindEvents();
    } catch (error) {
      this.showStatus(`初始化失败: ${error.message}`, 'error');
    }
  }

  /**
   * 加载配置
   */
  async loadConfig() {
    try {
      const response = await fetch('/api/config');
      if (!response.ok) {
        throw new Error('获取配置失败');
      }
      this.config = await response.json();
      this.renderModelList();
      this.populateSelects();
    } catch (error) {
      throw new Error(`加载配置失败: ${error.message}`);
    }
  }

  /**
   * 渲染模型列表
   */
  renderModelList() {
    const list = document.getElementById('modelList');

    if (!this.config.models || this.config.models.length === 0) {
      list.innerHTML = '';
      return;
    }

    list.innerHTML = this.config.models
      .map(
        model => `
        <li>
          <span>${model}</span>
          <button class="btn btn-danger delete-btn" data-model="${model}">删除</button>
        </li>
      `
      )
      .join('');
  }

  /**
   * 填充下拉框
   */
  populateSelects() {
    const types = ['sonnet', 'opus', 'haiku'];

    types.forEach(type => {
      const select = document.getElementById(`${type}Model`);

      if (!this.config.models || this.config.models.length === 0) {
        select.innerHTML = '<option value="">暂无可用模型</option>';
        select.disabled = true;
        return;
      }

      select.disabled = false;

      // 添加"默认"选项
      const currentValue = this.config.currentSelection[type] || '';
      const defaultSelected = currentValue === '' ? 'selected' : '';

      let options = `<option value="" ${defaultSelected}>默认（使用系统默认配置）</option>`;

      // 添加模型选项
      options += this.config.models
        .map(model => {
          const selected = model === currentValue ? 'selected' : '';
          return `<option value="${model}" ${selected}>${model}</option>`;
        })
        .join('');

      select.innerHTML = options;
    });
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 添加模型
    document.getElementById('addModel').addEventListener('click', () =>
      this.addModel()
    );

    // 回车键添加模型
    document.getElementById('newModel').addEventListener('keypress', e => {
      if (e.key === 'Enter') {
        this.addModel();
      }
    });

    // 删除模型（事件委托）
    document.getElementById('modelList').addEventListener('click', e => {
      if (e.target.classList.contains('delete-btn')) {
        this.deleteModel(e.target.dataset.model);
      }
    });

    // 保存配置
    document.getElementById('saveConfig').addEventListener('click', () =>
      this.saveConfig()
    );
  }

  /**
   * 添加模型
   */
  async addModel() {
    const input = document.getElementById('newModel');
    const modelName = input.value.trim();

    if (!modelName) {
      this.showStatus('请输入模型名称', 'error');
      return;
    }

    try {
      const response = await fetch('/api/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelName })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || '添加失败');
      }

      input.value = '';
      this.showStatus(`✅ ${result.message}`, 'success');
      await this.loadConfig();
    } catch (error) {
      this.showStatus(`❌ ${error.message}`, 'error');
    }
  }

  /**
   * 删除模型
   */
  async deleteModel(modelName) {
    if (!confirm(`确定要删除模型 "${modelName}" 吗？`)) {
      return;
    }

    try {
      const response = await fetch(
        `/api/models/${encodeURIComponent(modelName)}`,
        {
          method: 'DELETE'
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || '删除失败');
      }

      this.showStatus(`✅ ${result.message}`, 'success');
      await this.loadConfig();
    } catch (error) {
      this.showStatus(`❌ ${error.message}`, 'error');
    }
  }

  /**
   * 保存配置
   */
  async saveConfig() {
    const sonnet = document.getElementById('sonnetModel').value;
    const opus = document.getElementById('opusModel').value;
    const haiku = document.getElementById('haikuModel').value;

    // 允许空值（表示使用默认配置）
    const selections = { sonnet, opus, haiku };

    try {
      // 禁用保存按钮，防止重复点击
      const saveBtn = document.getElementById('saveConfig');
      const originalText = saveBtn.textContent;
      saveBtn.disabled = true;
      saveBtn.textContent = '保存中...';

      const response = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selections })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || '保存失败');
      }

      // 显示成功消息（带复制按钮）
      this.showStatus({
        message: result.message,
        backupPath: result.backupPath,
        reloadCommand: result.reloadCommand
      }, 'success');

      // 重新启用按钮
      saveBtn.disabled = false;
      saveBtn.textContent = originalText;
    } catch (error) {
      this.showStatus(`❌ 保存失败: ${error.message}`, 'error');

      // 重新启用按钮
      const saveBtn = document.getElementById('saveConfig');
      saveBtn.disabled = false;
      saveBtn.textContent = '💾 保存并应用配置';
    }
  }

  /**
   * 显示状态消息
   */
  showStatus(message, type = 'success') {
    const statusEl = document.getElementById('status');
    statusEl.className = `status-message show ${type}`;

    // 如果是保存成功的消息（对象格式）
    if (type === 'success' && typeof message === 'object' && message.reloadCommand) {
      statusEl.innerHTML = `
        <div class="status-title">✅ ${message.message}</div>
        <div class="status-info">备份文件: ${message.backupPath}</div>
        <div class="status-command">
          <div class="command-label">请在终端执行以下命令使配置生效：</div>
          <div class="command-box">
            <code>${message.reloadCommand}</code>
            <button class="btn-copy" onclick="window.modelManager.copyCommand('${message.reloadCommand}', event)">
              📋 复制命令
            </button>
          </div>
        </div>
        <div class="status-tip">或者重新打开终端窗口。</div>
      `;
      return;
    }

    // 普通文本消息
    statusEl.textContent = message;

    // 格式化多行消息
    if (typeof message === 'string' && message.includes('\n')) {
      const lines = message.split('\n');
      const firstLine = lines[0];
      const restLines = lines.slice(1).join('\n');

      statusEl.innerHTML = `
        <div>${firstLine}</div>
        <pre>${restLines}</pre>
      `;
    }

    // 3秒后自动隐藏错误消息
    if (type === 'error') {
      setTimeout(() => {
        statusEl.classList.remove('show');
      }, 3000);
    }
  }

  /**
   * 复制命令到剪贴板
   */
  async copyCommand(command, event) {
    try {
      await navigator.clipboard.writeText(command);

      // 临时改变按钮文本
      const btn = event.target;
      const originalText = btn.textContent;
      btn.textContent = '✅ 已复制';
      btn.style.background = '#48bb78';

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 2000);
    } catch (error) {
      console.error('复制失败:', error);
      alert('复制失败，请手动复制命令');
    }
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  window.modelManager = new ModelManager();
});
