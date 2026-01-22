const express = require('express');
const path = require('path');
const ConfigManager = require('./lib/config-manager');
const ZshrcManager = require('./lib/zshrc-manager');

const app = express();
const PORT = 3000;

// 中间件
app.use(express.json());
app.use(express.static('public'));

// 初始化管理器
const configManager = new ConfigManager();
const zshrcManager = new ZshrcManager();

/**
 * 获取当前配置
 */
app.get('/api/config', async (req, res) => {
  try {
    const config = await configManager.getConfig();
    res.json(config);
  } catch (error) {
    console.error('获取配置失败:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 添加模型
 */
app.post('/api/models', async (req, res) => {
  try {
    const { modelName } = req.body;

    if (!modelName) {
      return res.status(400).json({ error: '模型名称不能为空' });
    }

    const config = await configManager.addModel(modelName);
    res.json({
      success: true,
      message: `模型 "${modelName}" 添加成功`,
      config
    });
  } catch (error) {
    console.error('添加模型失败:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * 删除模型
 */
app.delete('/api/models/:name', async (req, res) => {
  try {
    const modelName = decodeURIComponent(req.params.name);
    const config = await configManager.deleteModel(modelName);

    res.json({
      success: true,
      message: `模型 "${modelName}" 删除成功`,
      config
    });
  } catch (error) {
    console.error('删除模型失败:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * 保存配置到.zshrc
 */
app.post('/api/save', async (req, res) => {
  try {
    const { selections } = req.body;

    if (!selections || selections.sonnet === undefined || selections.opus === undefined || selections.haiku === undefined) {
      return res.status(400).json({ error: '环境变量选择不完整' });
    }

    // 1. 保存到config.json
    await configManager.saveSelections(selections);

    // 2. 创建.zshrc备份
    const backupPath = await zshrcManager.createBackup();

    // 3. 更新.zshrc
    const config = await configManager.getConfig();
    await zshrcManager.updateConfig(config.models, selections);

    res.json({
      success: true,
      message: '配置已保存',
      backupPath,
      reloadCommand: 'source ~/.zshrc'
    });
  } catch (error) {
    console.error('保存配置失败:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 启动服务器
 */
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 Anthropic 模型环境变量管理工具已启动');
  console.log('='.repeat(60));
  console.log(`📍 访问地址: http://localhost:${PORT}`);
  console.log(`📁 项目目录: ${__dirname}`);
  console.log('='.repeat(60));
  console.log('按 Ctrl+C 停止服务器');
  console.log('');
});
