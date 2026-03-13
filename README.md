# Melbon Blog

영화 리뷰와 일상을 올릴 수 있는 개인 블로그용 Next.js 프로젝트입니다.

## 포함 기능

- 공개 블로그 메인 페이지와 상세 페이지
- 로그인 가능한 어드민 작성 화면
- 이미지/동영상 업로드, 글 작성, 수정, 삭제
- 글 데이터를 `data/posts.json`에 저장하는 간단한 CMS 구조
- 업로드 파일을 `public/uploads`에 저장하는 로컬 미디어 저장 방식
- 흰 배경과 검은 타이포 중심의 인터랙티브한 레이아웃

## 실행

1. Node.js 20 이상 설치
2. `.env.example`을 복사해 `.env.local` 생성 후 `ADMIN_PASSWORD` 설정
3. 의존성 설치
4. 개발 서버 실행

```bash
copy .env.example .env.local
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 공개 페이지, `http://localhost:3000/admin`으로 어드민 페이지를 확인할 수 있습니다.

## 참고

- 현재 버전은 단일 관리자 비밀번호 기반 인증입니다.
- 실제 운영을 길게 가져가려면 데이터베이스, 사용자 계정, 이미지 최적화 스토리지를 추가하는 것을 권장합니다.
