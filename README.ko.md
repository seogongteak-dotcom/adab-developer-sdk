# ADAB 개발자 SDK

ADAB(Android Device AI Bridge)의 공개 기능 카탈로그와 기업용 API 클라이언트, Android 협력 앱 예제입니다. 기업용 서비스는 조직·프로젝트 키, 사용량 한도 및 정산 명세를 별도로 관리합니다.

1. Node.js 22 이상에서 `npm ci`를 실행한 다음 `npm test`로 계정 없이 SDK를 시험할 수 있습니다.
2. [카탈로그](catalog.json)에서 기능 ID를 찾고 [OpenAPI 계약](openapi.json)에서 요청과 응답을 확인합니다.
3. [샌드박스 신청](https://github.com/seogongteak-dotcom/adab-developer-sdk/issues/new/choose)에 연동 목적과 기능 ID를 적습니다. 공개 이슈에는 키나 개인정보를 적지 않습니다.
4. 발급받은 프로젝트 키는 서버 환경에 보관합니다. `ADAB_ORIGIN`을 `https://sandbox-api.adab.work`로 지정하고 `ADAB_ORGANIZATION`, `ADAB_PROJECT`, `ADAB_PROJECT_CREDENTIAL`을 설정한 뒤 `npm run demo`로 조회를 시험합니다.

API 레벨 조회는 카탈로그의 최소 버전을 비교합니다. 기기별 지원 여부는 실행기가 하드웨어·권한·만료를 독립적으로 확인합니다. 실제 효과를 확인할 수 없으면 `unknown`으로 보고하고 자동 재실행하지 않습니다. [Android Binder 예제](android/README.md)는 협력 앱이 승인된 브릿지에 제한된 기능을 제공하는 방법을 보여줍니다.

샌드박스에는 기업용 API 이용료가 붙지 않습니다. [영문 안내](README.md)에서 중복 방지와 집계 규칙을 확인할 수 있습니다.
