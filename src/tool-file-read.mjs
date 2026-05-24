import 'dotenv/config';
import { ChatOpenAI } from "@langchain/openai";
import { tool } from "@langchain/core/tools"
import { HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import fs from 'node:fs/promises'
import { z } from 'zod';

const model = new ChatOpenAI({
    model: process.env.MODEL_NAME,
    configuration: {
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: process.env.OPENAI_BASE_URL,
    },
    temperature: 0, // 0: 最确定性，1: 最不确定性 默认0.7, 越低越确定性越高
});

const readFileTool = tool(
  async ({filePath}) => {
    const content = await fs.readFile(filePath, 'utf8');
    console.log(`[工具调用] read_file: ${filePath}, 成功读取 ${content.length} 字符`);
    return `文件内容:\n${content}`;
  },
  {
    name: "read_file",
    description: "用此工具来读取文件内容。当用户要求读取文件、查看代码、分析文件内容时，调用此工具。输入文件路径（可以包含相对路径或绝对路径）",
    schema: z.object({
      filePath: z.string().describe("文件路径"),
    }),
  }
)


const tools = [readFileTool];

const modelWithTools = model.bindTools(tools);

const messages = [
  new SystemMessage(`你是一个代码助手，可以使用工具读取文件并解释代码。

工作流程：
1. 用户要求读取文件时，立即调用 read_file 工具
2. 等待工具返回文件内容
3. 基于文件内容进行分析和解释

可用工具：
- read_file: 读取文件内容（使用此工具来获取文件内容）
`),
new HumanMessage('请读取 src/tool-file-read.mjs 文件内容并解释代码')
  // new HumanMessage('请读取 src/tool-file-read.mjs 文件内容并解释代码, 请读取 src/hello-langchain.mjs 文件内容并解释代码')
];


let response = await modelWithTools.invoke(messages);
// console.log(response);

messages.push(response);

while(response.tool_calls && response.tool_calls.length > 0) {
  console.log(`\n[检测到 ${response.tool_calls.length} 个工具调用]`);

  // 执行所有工具调用
  const toolResults = await Promise.all(response.tool_calls.map(async (toolCall) => {
    const tool = tools.find(tool => tool.name === toolCall.name);
    if (!tool) {
      throw new Error(`未找到工具: ${toolCall.name}`);
    }
    console.log(`[执行工具] ${toolCall.name}, 参数: ${JSON.stringify(toolCall.args)}`);

    try {
      const result = await tool.invoke(toolCall.args);
      return result
    } catch (error) {
      console.error(`[工具调用失败] ${toolCall.name}, 错误: ${error.message}`);
    }
  }));

  // 将工具结果添加到消息历史
  response.tool_calls.forEach((toolCall, index) => {
    messages.push(new ToolMessage({
      content: toolResults[index],
      tool_call_id: toolCall.id,
    }));
  });

  // console.log(`\n[等待模型响应...]`, messages);
  // 再次调用模型，传入工具结果
  response = await modelWithTools.invoke(messages);
  messages.push(response);

}


console.log('\n[最终响应]:');
console.log(response.content);