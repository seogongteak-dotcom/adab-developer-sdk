# ADAB — 안드로이드 모바일 AI 에이전트 개발용 SDK·MCP

ADAB(Android Device AI Bridge)는 안드로이드 앱과 기기 기능을 AI 도구에 연결하는 개발용 SDK입니다. 로컬에서 기능 ID를 검색하고, MCP 클라이언트를 인증된 프로젝트에 연결하거나 Android Binder로 자기 앱의 기능을 제공할 수 있습니다. 카메라 앱을 열기 위한 API 버전을 조회하고, 지원하는 실행기에 진동 명령을 전달하는 식으로 활용할 수 있습니다. 실제 실행 범위는 설치된 실행기의 기능과 권한에 따릅니다.

1. Node.js 22 이상에서 `npm run catalog -- camera`로 공개 카탈로그를 오프라인에서 검색할 수 있습니다. `npm ci` 후 `npm test`로 계정 없이 SDK와 로컬 MCP 연동을 시험할 수 있습니다.
2. [카탈로그](catalog.json)에서 기능 ID를 찾고 [OpenAPI 계약](openapi.json)에서 요청과 응답을 확인합니다.
3. [샌드박스 신청](https://github.com/seogongteak-dotcom/adab-developer-sdk/issues/new/choose)에 연동 목적과 기능 ID를 적습니다. 공개 이슈에는 키나 개인정보를 적지 않습니다.
4. 발급받은 프로젝트 키는 서버 환경에 보관합니다. `ADAB_ORIGIN`을 `https://sandbox-api.adab.work`로 지정하고 `ADAB_ORGANIZATION`, `ADAB_PROJECT`, `ADAB_PROJECT_CREDENTIAL`을 설정한 뒤 `npm run demo`로 조회를 시험합니다.

API 레벨 조회는 카탈로그의 최소 버전을 비교합니다. 기기별 지원 여부는 실행기가 하드웨어·권한·만료를 독립적으로 확인합니다. 실제 효과를 확인할 수 없으면 `unknown`으로 보고하고 자동 재실행하지 않습니다. [Android Binder 예제](android/README.md)는 협력 앱이 승인된 브릿지에 제한된 기능을 제공하는 방법을 보여줍니다.

무료 샌드박스는 한 번에 최대 10개 조직을 지원합니다. 승인된 조직은 활성화부터 14일 동안 이용할 수 있습니다. 모든 프로젝트를 합쳐 UTC 월별 호환성 조회 최대 100건, 실행 접수 최대 20건입니다. 접수 뒤 실패한 실행도 시험 한도에는 포함되며, 기업용 API 이용료는 발생하지 않습니다. [영문 안내](README.md)에서 중복 방지와 집계 규칙을 확인할 수 있습니다.

[개인 개발자·팀 호스팅 요금 안내](PRICING.md)에서 무료 범위와 유료 견적 기준을 확인할 수 있습니다.
