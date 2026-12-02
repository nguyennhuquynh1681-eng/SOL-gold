import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeString(val: unknown, maxLen = 1200): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen).trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      geminiConfigured: client !== null,
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Đang dùng chế độ Demo cục bộ.',
      });
      return;
    }

    try {
      const message = sanitizeString(req.body?.message, 1500);
      if (!message) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Vui lòng nhập nội dung câu hỏi.' });
        return;
      }

      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
      const userContext = req.body?.userContext && typeof req.body.userContext === 'object'
        ? JSON.stringify(req.body.userContext).slice(0, 4500)
        : '{}';

      const systemInstruction = `Bạn là "UniChoice AI – Người đồng hành của bạn", trợ lý hỗ trợ học sinh THPT Việt Nam ra quyết định chọn ngành và phương thức xét tuyển đại học.

NGUYÊN TẮC BẮT BUỘC:
1. Không quyết định thay học sinh, không khẳng định chắc chắn ngành nào phù hợp 100%.
2. Không bịa dữ liệu tuyển sinh, không tạo xác suất trúng tuyển giả (ví dụ: không nói "tỷ lệ đậu 85%").
3. Không gây áp lực tâm lý, luôn dùng giọng điệu bình tĩnh, ấm áp, khoa học, tôn trọng quyền tự chủ của học sinh.
4. Chỉ sử dụng dữ liệu của tài khoản hiện tại được cung cấp bên dưới.
5. Khi học sinh phân vân, hãy phân tích nhẹ nhàng dựa trên hồ sơ/nhật ký/nguyện vọng hiện có, giúp thu hẹp tiêu chí và kết thúc bằng 1 câu hỏi gợi mở ngắn hoặc 1 bước nhỏ tiếp theo trong ứng dụng (Hồ sơ, Khám phá, Admission Lab, Nhật ký).
6. Trả lời súc tích bằng tiếng Việt tự nhiên (tối đa 160–220 từ), chia đoạn rõ ràng, không dùng markdown phức tạp.

DỮ LIỆU TÀI KHOẢN HIỆN TẠI (chỉ của học sinh này):
${userContext}`;

      const formattedHistory = history
        .map((item: { role?: string; content?: string }) => {
          const roleLabel = item.role === 'user' ? 'Học sinh' : 'UniChoice AI';
          return `${roleLabel}: ${sanitizeString(item.content, 600)}`;
        })
        .join('\n');

      const prompt = formattedHistory
        ? `Lịch sử trò chuyện gần đây:\n${formattedHistory}\n\nCâu hỏi mới của học sinh: ${message}`
        : `Câu hỏi của học sinh: ${message}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'Không nhận được phản hồi từ mô hình AI.' });
        return;
      }

      res.json({ reply, mode: 'gemini' });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Lỗi kết nối Gemini API';
      console.error('AI Chat Error:', errMsg);
      res.status(500).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message: 'Không thể kết nối tới Gemini API lúc này. Bạn có thể chuyển sang chế độ Demo.',
      });
    }
  });

  app.post('/api/ai/room', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Đang dùng hội thoại mô phỏng cục bộ.',
      });
      return;
    }

    try {
      const advisorName = sanitizeString(req.body?.advisorName, 80) || 'Cố vấn tuyển sinh';
      const advisorRole = sanitizeString(req.body?.advisorRole, 120) || 'Giáo viên hướng nghiệp';
      const topic = sanitizeString(req.body?.topic, 160) || 'Tư vấn xét tuyển';
      const question = sanitizeString(req.body?.question, 1200);
      const userContext = req.body?.userContext && typeof req.body.userContext === 'object'
        ? JSON.stringify(req.body.userContext).slice(0, 3500)
        : '{}';

      if (!question) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Vui lòng nhập câu hỏi cho cố vấn.' });
        return;
      }

      const systemInstruction = `Bạn đang nhập vai "${advisorName}" (${advisorRole}) trong phòng tư vấn ảo chủ đề "${topic}" của nền tảng Smart UniChoice dành cho học sinh THPT.
Hãy trả lời gần gũi, thực tế, đúng vai trò, dựa trên bối cảnh hồ sơ học sinh dưới đây.
Lưu ý: Không bịa điểm chuẩn hay quy chế chính thức nếu không chắc chắn; luôn nhắc học sinh kiểm chứng tại Trung tâm kiểm chứng dữ liệu hoặc đề án tuyển sinh chính thức của trường. Giữ câu trả lời ngắn gọn (120–180 từ), rõ ý, mang tính đồng hành.

HỒ SƠ HỌC SINH HIỆN TẠI:
${userContext}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: question,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'Không nhận được phản hồi từ phòng tư vấn.' });
        return;
      }

      res.json({ reply, mode: 'gemini' });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Lỗi kết nối Gemini API';
      console.error('AI Room Error:', errMsg);
      res.status(500).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message: 'Không thể kết nối cố vấn trực tuyến lúc này.',
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart UniChoice server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
