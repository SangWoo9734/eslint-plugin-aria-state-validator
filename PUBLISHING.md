# NPM 배포 가이드

## 사전 준비

### 1. NPM 계정 준비
```bash
# NPM 계정이 없다면 생성
# https://www.npmjs.com/signup

# 로그인
npm login
```

### 2. 패키지 이름 확인
```bash
# 패키지 이름이 사용 가능한지 확인
npm search eslint-plugin-aria-state-validator
```

## 배포 전 체크리스트

### ✅ 필수 확인 사항

- [ ] 모든 테스트 통과 (`npm test`)
- [ ] package.json의 author, repository URL 확인
- [ ] LICENSE 파일 존재
- [ ] README.md 작성 완료
- [ ] CHANGELOG.md 업데이트
- [ ] .npmignore 설정 확인

### 📋 현재 상태

```bash
# 테스트 실행
npm test
# ✅ Test Suites: 2 passed, 2 total
# ✅ Tests: 40 passed, 40 total

# 패키지에 포함될 파일 확인
npm pack --dry-run

# 예상 크기 확인
```

## 배포 단계

### 1. 최종 확인
```bash
# 작업 디렉토리 상태 확인
git status

# 모든 변경사항 커밋 (선택사항)
git add .
git commit -m "chore: prepare for v1.0.0 release"
```

### 2. NPM 배포
```bash
# 배포 (prepublishOnly 스크립트가 자동으로 테스트 실행)
npm publish

# 만약 조직 스코프로 배포하려면:
# npm publish --access public
```

### 3. Git 태그 생성 (선택사항)
```bash
git tag v1.0.0
git push origin v1.0.0
```

## 배포 후 확인

### 1. NPM 페이지 확인
```
https://www.npmjs.com/package/eslint-plugin-aria-state-validator
```

### 2. 설치 테스트
```bash
# 새 디렉토리에서 설치 테스트
mkdir test-install
cd test-install
npm init -y
npm install eslint-plugin-aria-state-validator

# 설치 확인
npm list eslint-plugin-aria-state-validator
```

## 버전 업데이트

### Semantic Versioning
- **Major (1.0.0 → 2.0.0)**: Breaking changes
- **Minor (1.0.0 → 1.1.0)**: New features (backwards compatible)
- **Patch (1.0.0 → 1.0.1)**: Bug fixes

```bash
# 버전 업데이트
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0

# 배포
npm publish
```

## 배포 취소 (24시간 이내만 가능)

```bash
# 특정 버전 취소
npm unpublish eslint-plugin-aria-state-validator@1.0.0

# 전체 패키지 삭제 (신중하게!)
npm unpublish eslint-plugin-aria-state-validator --force
```

## 패키지 정보

- **이름**: eslint-plugin-aria-state-validator
- **버전**: 1.0.0
- **라이선스**: MIT
- **저장소**: https://github.com/comento/eslint-plugin-aria-state-validator

## 배포 파일 목록

`.npmignore`에 의해 다음 파일들만 배포됩니다:

```
eslint-plugin-aria-state-validator/
├── index.js                 # 플러그인 엔트리 포인트
├── lib/
│   └── rules/              # 규칙 파일들
│       ├── state-dependent-aria-validator.js
│       └── static-aria-validator.js
├── README.md               # 영문 문서
├── README.ko.md            # 한글 문서
├── LICENSE                 # MIT 라이선스
├── CHANGELOG.md            # 변경 이력
└── package.json            # 패키지 메타데이터
```

**제외되는 파일:**
- `__tests__/` - 테스트 파일
- `examples/` - 예제 파일
- `node_modules/` - 의존성
- `.eslintrc*`, `eslint.config.js` - 개발 설정

## 문제 해결

### "You do not have permission to publish"
```bash
# 로그인 확인
npm whoami

# 다시 로그인
npm logout
npm login
```

### "Package name too similar to existing package"
- 패키지 이름을 변경하거나
- 조직 스코프 사용: `@comento/eslint-plugin-aria-state-validator`

### "Version already exists"
```bash
# 버전 업데이트 후 다시 배포
npm version patch
npm publish
```

## 배포 후 홍보

1. **GitHub Release 생성**
   - https://github.com/comento/eslint-plugin-aria-state-validator/releases/new
   - Tag: v1.0.0
   - CHANGELOG.md 내용 포함

2. **README 배지 추가**
   ```markdown
   [![npm version](https://badge.fury.io/js/eslint-plugin-aria-state-validator.svg)](https://www.npmjs.com/package/eslint-plugin-aria-state-validator)
   [![npm downloads](https://img.shields.io/npm/dm/eslint-plugin-aria-state-validator.svg)](https://www.npmjs.com/package/eslint-plugin-aria-state-validator)
   ```

3. **커뮤니티 공유**
   - Reddit: r/javascript, r/reactjs
   - Dev.to
   - Twitter/X
   - 한국 개발자 커뮤니티

## 유지보수

```bash
# 이슈 모니터링
https://github.com/comento/eslint-plugin-aria-state-validator/issues

# NPM 통계 확인
https://www.npmjs.com/package/eslint-plugin-aria-state-validator
```
