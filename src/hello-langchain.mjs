import { ChatOpenAI } from "@langchain/openai";

// 临时直接使用配置，等 dotenv 安装完成后可以改回环境变量
const model = new ChatOpenAI({
    model: "deepseek-v4-flash",
    configuration: {
        apiKey: 'sk-d7e61da465e34884bdf2b2ca42f081dd',
        baseURL: "https://api.deepseek.com/v1", // 注意需要 /v1
    }
});

const response = await model.invoke("介绍下自己");

console.log(response.content);