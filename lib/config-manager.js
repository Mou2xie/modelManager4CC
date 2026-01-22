const fs = require('fs').promises;
const path = require('path');

const CONFIG_FILE = path.join(__dirname, '..', 'config.json');

class ConfigManager {
  constructor() {
    this.config = null;
  }

  /**
   * 加载配置文件
   */
  async load() {
    try {
      const data = await fs.readFile(CONFIG_FILE, 'utf-8');
      this.config = JSON.parse(data);
      return this.config;
    } catch (error) {
      if (error.code === 'ENOENT') {
        // 文件不存在，返回默认配置
        this.config = {
          models: [],
          currentSelection: {
            sonnet: '',
            opus: '',
            haiku: ''
          }
        };
        return this.config;
      }
      throw new Error(`加载配置文件失败: ${error.message}`);
    }
  }

  /**
   * 保存配置文件
   */
  async save() {
    try {
      const data = JSON.stringify(this.config, null, 2);
      await fs.writeFile(CONFIG_FILE, data, 'utf-8');
    } catch (error) {
      throw new Error(`保存配置文件失败: ${error.message}`);
    }
  }

  /**
   * 验证模型名称
   */
  validateModelName(name) {
    if (!name || typeof name !== 'string') {
      throw new Error('模型名称不能为空');
    }

    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      throw new Error('模型名称不能为空');
    }

    return trimmedName;
  }

  /**
   * 添加模型
   */
  async addModel(modelName) {
    if (!this.config) {
      await this.load();
    }

    const validatedName = this.validateModelName(modelName);

    // 检查是否已存在
    if (this.config.models.includes(validatedName)) {
      throw new Error(`模型 "${validatedName}" 已存在`);
    }

    this.config.models.push(validatedName);
    await this.save();
    return this.config;
  }

  /**
   * 删除模型
   */
  async deleteModel(modelName) {
    if (!this.config) {
      await this.load();
    }

    // 检查模型是否存在
    const index = this.config.models.indexOf(modelName);
    if (index === -1) {
      throw new Error(`模型 "${modelName}" 不存在`);
    }

    // 检查是否正在被使用
    const { currentSelection } = this.config;
    const inUse = Object.values(currentSelection).includes(modelName);

    if (inUse) {
      const usedBy = [];
      if (currentSelection.sonnet === modelName) usedBy.push('SONNET');
      if (currentSelection.opus === modelName) usedBy.push('OPUS');
      if (currentSelection.haiku === modelName) usedBy.push('HAIKU');

      throw new Error(
        `无法删除模型 "${modelName}"：该模型正在被环境变量 ${usedBy.join(', ')} 使用中。请先切换到其他模型。`
      );
    }

    // 删除模型
    this.config.models.splice(index, 1);
    await this.save();
    return this.config;
  }

  /**
   * 保存环境变量选择
   */
  async saveSelections(selections) {
    if (!this.config) {
      await this.load();
    }

    // 验证所有选择的模型都在列表中（空字符串表示使用默认配置）
    const { sonnet, opus, haiku } = selections;

    // 只验证非空的选择
    if (sonnet && !this.config.models.includes(sonnet)) {
      throw new Error(`SONNET模型 "${sonnet}" 不在模型列表中`);
    }
    if (opus && !this.config.models.includes(opus)) {
      throw new Error(`OPUS模型 "${opus}" 不在模型列表中`);
    }
    if (haiku && !this.config.models.includes(haiku)) {
      throw new Error(`HAIKU模型 "${haiku}" 不在模型列表中`);
    }

    this.config.currentSelection = {
      sonnet: sonnet || '',
      opus: opus || '',
      haiku: haiku || ''
    };

    await this.save();
    return this.config;
  }

  /**
   * 获取当前配置
   */
  async getConfig() {
    if (!this.config) {
      await this.load();
    }
    return this.config;
  }
}

module.exports = ConfigManager;
