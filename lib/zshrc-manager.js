const fs = require('fs').promises;
const path = require('path');
const os = require('os');

const ZSHRC_PATH = path.join(os.homedir(), '.zshrc');
const START_MARKER = '# === ANTHROPIC MODEL CONFIG START (Managed by Model Manager) ===';
const END_MARKER = '# === ANTHROPIC MODEL CONFIG END ===';

class ZshrcManager {
  /**
   * 读取.zshrc文件
   */
  async readZshrc() {
    try {
      return await fs.readFile(ZSHRC_PATH, 'utf-8');
    } catch (error) {
      throw new Error(`无法读取.zshrc文件: ${error.message}`);
    }
  }

  /**
   * 生成配置区块内容
   */
  generateConfigBlock(models, selections) {
    // 只为非空值生成 export 语句
    const exports = [];
    if (selections.sonnet) {
      exports.push(`export ANTHROPIC_DEFAULT_SONNET_MODEL="${selections.sonnet}"`);
    }
    if (selections.opus) {
      exports.push(`export ANTHROPIC_DEFAULT_OPUS_MODEL="${selections.opus}"`);
    }
    if (selections.haiku) {
      exports.push(`export ANTHROPIC_DEFAULT_HAIKU_MODEL="${selections.haiku}"`);
    }

    // 构建配置区块（不包含模型列表）
    let configBlock = `${START_MARKER}`;

    // 如果有 export 语句，添加
    if (exports.length > 0) {
      configBlock += `\n${exports.join('\n')}\n`;
    } else {
      configBlock += '\n';
    }

    configBlock += `${END_MARKER}`;

    return configBlock;
  }

  /**
   * 更新.zshrc配置
   */
  async updateConfig(models, selections) {
    const content = await this.readZshrc();
    const newBlock = this.generateConfigBlock(models, selections);

    // 查找标记区块
    const startIdx = content.indexOf(START_MARKER);
    const endIdx = content.indexOf(END_MARKER);

    let newContent;
    if (startIdx !== -1 && endIdx !== -1) {
      // 替换现有区块
      newContent =
        content.substring(0, startIdx) +
        newBlock + '\n' +
        content.substring(endIdx + END_MARKER.length);
    } else {
      // 首次添加（追加到文件末尾）
      newContent = content.trimEnd() + '\n\n' + newBlock + '\n';
    }

    // 原子性写入：先写临时文件，再重命名
    const tempPath = ZSHRC_PATH + '.tmp';
    try {
      await fs.writeFile(tempPath, newContent, 'utf-8');
      await fs.rename(tempPath, ZSHRC_PATH);
      return true;
    } catch (error) {
      // 清理临时文件
      try {
        await fs.unlink(tempPath);
      } catch {}
      throw new Error(`更新.zshrc失败: ${error.message}`);
    }
  }

  /**
   * 创建备份
   */
  async createBackup() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = `${ZSHRC_PATH}.backup.${timestamp}`;
      await fs.copyFile(ZSHRC_PATH, backupPath);
      return backupPath;
    } catch (error) {
      throw new Error(`创建备份失败: ${error.message}`);
    }
  }

  /**
   * 检查配置区块是否存在
   */
  async hasConfigBlock() {
    try {
      const content = await this.readZshrc();
      return content.includes(START_MARKER) && content.includes(END_MARKER);
    } catch {
      return false;
    }
  }
}

module.exports = ZshrcManager;
