import { UserWorkspaceData } from '../types';
import { MAJORS_CATALOG } from '../data/mockDataset';

export interface AIStatus {
  geminiConfigured: boolean;
  model: string;
}

export async function fetchAIStatus(): Promise<AIStatus> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) return { geminiConfigured: false, model: 'gemini-4-hydrogen' };
    return (await res.json()) as AIStatus;
  } catch {
    return { geminiConfigured: false, model: 'gemini-4-hydrogen' };
  }
}

export function buildUserContextPayload(workspace: UserWorkspaceData) {
  const { profile, shortlistedMajorIds, wishes, scenarios, journalEntries } = workspace;
  const shortlistedNames = shortlistedMajorIds
    .map((id) => MAJORS_CATALOG.find((m) => m.id === id)?.name)
    .filter(Boolean);

  const avgHesitation =
    journalEntries.length > 0
      ? Number(
          (
            journalEntries.reduce((sum, j) => sum + j.hesitationLevel, 0) / journalEntries.length
          ).toFixed(1)
        )
      : null;

  const avgConfidence =
    journalEntries.length > 0
      ? Number(
          (
            journalEntries.reduce((sum, j) => sum + j.confidenceLevel, 0) / journalEntries.length
          ).toFixed(1)
        )
      : null;

  return {
    studentName: profile.fullName,
    grade: profile.grade,
    gpa12: profile.gpa12,
    estimatedExamScore: profile.estimatedExamScore,
    estimatedDgnlScore: profile.estimatedDgnlScore,
    ieltsScore: profile.ieltsScore,
    strongSubjects: profile.strongSubjects,
    interests: profile.interests,
    skills: profile.skills,
    careerDirection: profile.careerDirection,
    preferredRegion: profile.preferredRegion,
    financialCondition: profile.financialCondition,
    surveyGroups: profile.surveyResult?.suggestedGroups.map((g) => g.groupName) ?? [],
    shortlistedMajors: shortlistedNames,
    scenariosCount: scenarios.length,
    wishes: wishes.map((w) => ({
      order: w.order,
      majorName: w.majorName,
      universityName: w.universityName,
      method: w.methodLabel,
      tier: w.tier,
      passionLevel: w.passionLevel,
    })),
    recentJournal: journalEntries.slice(0, 4).map((j) => ({
      majorName: j.majorName,
      status: j.status,
      reasonChosen: j.reasonChosen,
      reasonEliminated: j.reasonEliminated,
      hesitationLevel: j.hesitationLevel,
      confidenceLevel: j.confidenceLevel,
    })),
    avgHesitation,
    avgConfidence,
  };
}

function generateLocalDemoChatReply(message: string, workspace: UserWorkspaceData): string {
  const q = message.toLowerCase();
  const { profile, shortlistedMajorIds, wishes, journalEntries } = workspace;
  const shortlistedNames = shortlistedMajorIds
    .map((id) => MAJORS_CATALOG.find((m) => m.id === id)?.name)
    .filter(Boolean) as string[];

  const strongText =
    profile.strongSubjects.length > 0
      ? profile.strongSubjects.join(', ')
      : 'chưa cập nhật môn thế mạnh';

  if (q.includes('phân vân') || q.includes('chọn ngành') || q.includes('nên học')) {
    if (shortlistedNames.length >= 2) {
      return `Dựa trên dữ liệu tài khoản của ${profile.fullName}, bạn đang có thế mạnh ở các môn (${strongText}) và đang lưu ${shortlistedNames.length} ngành để cân nhắc: ${shortlistedNames.join(', ')}.

Thay vì ép mình chọn ngay, bạn có thể mở mục Nhật ký quyết định → So sánh ưu nhược điểm để đặt các ngành này cạnh nhau theo 3 tiêu chí: mức độ yêu thích thực sự, năng lực hiện tại (điểm thi ước lượng ${profile.estimatedExamScore}/30) và môi trường làm việc mong muốn.

Bạn muốn mình cùng phân tích sâu hơn về ngành nào trước?`;
    }
    return `Chào ${profile.fullName}, hồ sơ hiện tại của bạn ghi nhận thế mạnh ở ${strongText}. Để bớt phân vân, bạn có thể làm Khảo sát định hướng ngắn trong mục "Hồ sơ của tôi" rồi lưu từ 2–3 ngành vào danh sách cân nhắc để dễ so sánh.

Hiện tại điều gì làm bạn băn khoăn nhất khi nghĩ đến việc chọn ngành?`;
  }

  if (q.includes('nguyện vọng') || q.includes('cảnh báo') || q.includes('an toàn')) {
    if (wishes.length === 0) {
      return `Hiện tại danh sách nguyện vọng của bạn chưa có lựa chọn nào. Bạn có thể vào mục Admission Lab → Bản đồ cạnh tranh để chọn thử 5–10 phương án cân đối theo 3 nhóm: Mơ ước, Phù hợp và An toàn tương đối.

Bạn muốn bắt đầu thử mô phỏng với phương thức xét tuyển nào?`;
    }
    const dreamCount = wishes.filter((w) => w.tier === 'Mơ ước').length;
    const safeCount = wishes.filter((w) => w.tier === 'An toàn tương đối').length;
    return `Bạn đang có ${wishes.length} nguyện vọng trong danh sách (${dreamCount} Mơ ước, ${safeCount} An toàn tương đối), với điểm thi THPT ước lượng ${profile.estimatedExamScore}/30${profile.ieltsScore > 0 ? ` và IELTS ${profile.ieltsScore}` : ''}.

${safeCount === 0 ? 'Lưu ý nhỏ: danh sách của bạn hiện chưa có nguyện vọng thuộc nhóm An toàn tương đối, bạn nên cân nhắc bổ sung ít nhất 1–2 phương án dự phòng để giảm áp lực.' : 'Cấu trúc danh sách của bạn đã có nhóm dự phòng, hãy kiểm tra lại xem nguyện vọng 1 đã đúng với ngành bạn yêu thích nhất chưa.'}

Bạn muốn rà soát lại tiêu chí sắp xếp thứ tự hay mô phỏng thêm kịch bản điểm mới?`;
  }

  if (q.includes('tóm tắt') || q.includes('quá trình') || q.includes('nhật ký')) {
    return `Tóm tắt hành trình hiện tại của ${profile.fullName}:
• Hồ sơ: Điểm THPT ước lượng ${profile.estimatedExamScore}/30 · GPA lớp 12: ${profile.gpa12} · Thế mạnh: ${strongText}.
• Khám phá: Đang cân nhắc ${shortlistedNames.length} ngành học (${shortlistedNames.join(', ') || 'chưa lưu ngành'}).
• Admission Lab & Nhật ký: Đã lập ${wishes.length} nguyện vọng và ghi ${journalEntries.length} nhật ký quyết định.

Đây là tiến trình tích cực vì bạn đang thu hẹp dần lựa chọn có căn cứ. Bước nhỏ tiếp theo bạn muốn làm là gì?`;
  }

  return `[Chế độ Demo nội bộ] Dựa trên hồ sơ của ${profile.fullName} (thế mạnh ${strongText}, điểm ước lượng ${profile.estimatedExamScore}/30, đang có ${shortlistedNames.length} ngành cân nhắc và ${wishes.length} nguyện vọng), mình sẵn sàng đồng hành giúp bạn sắp xếp lại suy nghĩ.

Mình sẽ không quyết định thay bạn, nhưng bạn có thể hỏi mình:
1. "So sánh giúp mình các ngành mình đang lưu"
2. "Nhận xét danh sách nguyện vọng hiện tại"
3. "Tóm tắt quá trình ra quyết định của mình"`;
}

export async function sendChatMessage(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  workspace: UserWorkspaceData
): Promise<{ reply: string; mode: 'gemini' | 'demo'; notice?: string }> {
  const userContext = buildUserContextPayload(workspace);

  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, userContext }),
    });

    if (res.ok) {
      const data = (await res.json()) as { reply: string; mode: 'gemini' };
      return { reply: data.reply, mode: 'gemini' };
    }

    const errData = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    return {
      reply: generateLocalDemoChatReply(message, workspace),
      mode: 'demo',
      notice:
        errData.message ||
        'Đang sử dụng Chế độ Demo (Logic nội bộ dựa trên hồ sơ của bạn) vì chưa kết nối Gemini API trực tuyến.',
    };
  } catch {
    return {
      reply: generateLocalDemoChatReply(message, workspace),
      mode: 'demo',
      notice: 'Đang sử dụng Chế độ Demo cục bộ (không có kết nối máy chủ AI).',
    };
  }
}

function generateLocalDemoRoomReply(
  roomId: string,
  question: string,
  workspace: UserWorkspaceData
): string {
  const { profile, wishes } = workspace;
  const q = question.toLowerCase();

  if (roomId === 'room-methods') {
    if (profile.ieltsScore >= 5.5 || q.includes('ielts')) {
      return `[Mô phỏng cố vấn] Với IELTS ${profile.ieltsScore || 'từ 5.5 trở lên'}, em có thêm lợi thế rõ rệt ở phương thức Xét tuyển kết hợp chứng chỉ ngoại ngữ. Tuy nhiên, thầy khuyên chỉ nên tập trung 2–3 phương thức chủ lực (ví dụ THPT + 1 phương thức sớm như Học bạ hoặc Kết hợp IELTS) để tránh dàn trải hồ sơ. Em nhớ kiểm tra quy chế quy đổi chính thức năm 2025 của từng trường trong Trung tâm kiểm chứng dữ liệu nhé!`;
    }
    return `[Mô phỏng cố vấn] Em không cần nộp tất cả các phương thức đâu. Hãy chọn 1 phương thức chính (như Điểm thi THPT ở mức ước lượng ${profile.estimatedExamScore}/30) và 1 phương thức dự phòng (như Học bạ GPA ${profile.gpa12} hoặc ĐGNL). Như vậy em vừa giảm áp lực vừa kiểm soát được rủi ro.`;
  }

  if (roomId === 'room-major') {
    return `[Mô phỏng giáo viên hướng nghiệp] Cô thấy trong hồ sơ em có thế mạnh ở ${profile.strongSubjects.join(', ') || 'nhiều môn'}. Khi phân vân giữa các ngành, em đừng chỉ nhìn tên ngành mà hãy xem danh sách "Môn học tiêu biểu" và "Công việc hằng ngày" trong Bản đồ nghề nghiệp. Thử chọn 1 tiêu chí quan trọng nhất với em trong 4 năm tới rồi ghi lại vào Nhật ký quyết định nhé!`;
  }

  if (roomId === 'room-wishes') {
    return `[Mô phỏng cố vấn] Danh sách hiện tại của em có ${wishes.length} nguyện vọng. Nguyên tắc vàng là: Đặt ngành em yêu thích nhất ở Nguyện vọng 1 (dù thuộc nhóm Mơ ước), theo sau là 2–3 nguyện vọng Phù hợp với mức điểm ${profile.estimatedExamScore}/30, và luôn giữ 1–2 nguyện vọng An toàn tương đối ở cuối. Em có thể mở bước "Cảnh báo rủi ro" trong Admission Lab để kiểm tra ngay độ cân đối nhé.`;
  }

  return `[Mô phỏng cựu học sinh] Năm lớp 12 mình cũng từng rất lo lắng giống em lúc này. Điều giúp mình bình tĩnh lại nhất là chuẩn bị trước bản scan học bạ, chứng chỉ ngoại ngữ và chốt một danh sách khoảng 5–7 nguyện vọng gọn gàng thay vì đăng ký tràn lan. Và kể cả có vào nguyện vọng 2 hay 3, cơ hội phát triển ở đại học vẫn rất mở nếu mình chủ động học hỏi!`;
}

export async function sendVirtualRoomQuestion(params: {
  roomId: string;
  advisorName: string;
  advisorRole: string;
  topic: string;
  question: string;
  workspace: UserWorkspaceData;
}): Promise<{ reply: string; mode: 'gemini' | 'demo' }> {
  const userContext = buildUserContextPayload(params.workspace);

  try {
    const res = await fetch('/api/ai/room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomId: params.roomId,
        advisorName: params.advisorName,
        advisorRole: params.advisorRole,
        topic: params.topic,
        question: params.question,
        userContext,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { reply: string; mode: 'gemini' };
      return { reply: data.reply, mode: 'gemini' };
    }
  } catch {
    // Fallback to transparent demo reply
  }

  return {
    reply: generateLocalDemoRoomReply(params.roomId, params.question, params.workspace),
    mode: 'demo',
  };
}
