/**
 * 사업자번호 휴폐업 상태 조회 서버
 * 로컬 실행: node server.js → http://localhost:3000
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 사업자번호 포맷 (하이픈 제거)
function normalizeBusinessNumber(num) {
  return String(num).replace(/\D/g, '');
}

// 공공데이터포털 국세청 사업자등록 상태조회 API 호출
async function fetchBusinessStatusFromAPI(b_no) {
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  if (!apiKey) return null;

  const url = 'https://api.odcloud.kr/api/nts-businessman/v1/status';
  try {
    const { data } = await axios.post(
      `${url}?serviceKey=${encodeURIComponent(apiKey)}`,
      { b_no: [b_no] },
      { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
    );
    return data;
  } catch (err) {
    console.error('API 호출 오류:', err.message);
    return null;
  }
}

// API 키 없을 때 로컬 테스트용 목 데이터
function getMockStatus(b_no) {
  const n = normalizeBusinessNumber(b_no);
  if (n.length !== 10) {
    return { status: 'invalid', message: '사업자번호 10자리를 입력해주세요.' };
  }
  // 테스트용: 끝 두 자리로 상태 분기
  const lastTwo = parseInt(n.slice(-2), 10) % 3;
  const statusMap = [
    { b_stt: '계속사업자', b_stt_cd: '01', tax_type: '일반과세자', message: '정상 영업 중인 사업자입니다.' },
    { b_stt: '휴업자', b_stt_cd: '02', tax_type: '일반과세자', message: '휴업 상태입니다.' },
    { b_stt: '폐업자', b_stt_cd: '03', tax_type: '일반과세자', end_dt: '20230101', message: '폐업된 사업자입니다.' }
  ];
  return { status: 'ok', data: [statusMap[lastTwo]] };
}

// 상태 조회 API
app.post('/api/status', async (req, res) => {
  const { businessNumber } = req.body;
  if (!businessNumber || !String(businessNumber).trim()) {
    return res.status(400).json({ success: false, message: '사업자번호를 입력해주세요.' });
  }

  const b_no = normalizeBusinessNumber(businessNumber);
  if (b_no.length !== 10) {
    return res.status(400).json({
      success: false,
      message: '사업자번호는 숫자 10자리여야 합니다. (하이픈 제외)'
    });
  }

  const apiResult = await fetchBusinessStatusFromAPI(b_no);
  if (apiResult && apiResult.data && apiResult.data.length > 0) {
    return res.json({
      success: true,
      source: 'api',
      data: apiResult.data
    });
  }

  if (apiResult && apiResult.statusCode) {
    return res.status(apiResult.statusCode).json({
      success: false,
      message: apiResult.message || '조회 중 오류가 발생했습니다.'
    });
  }

  // API 키 없음 또는 실패 시 목 데이터 반환 (로컬 테스트용)
  const mock = getMockStatus(b_no);
  if (mock.status === 'invalid') {
    return res.status(400).json({ success: false, message: mock.message });
  }
  res.json({
    success: true,
    source: 'mock',
    data: mock.data
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`서버 실행: http://localhost:${PORT}`);
  if (!process.env.DATA_GO_KR_API_KEY) {
    console.log('※ API 키가 없어 목(mock) 데이터로 동작합니다. 실제 조회는 .env에 DATA_GO_KR_API_KEY를 설정하세요.');
  }
});
