# 룬바우 · RUNEVOW

**[브라우저에서 룬바우 플레이하기](https://runevow.newghat32.chatgpt.site/)**

불 하나로 화염구를, 불과 돌과 죽음으로 메테오를 시전하세요. 여섯 룬을 조합해 83가지 주문을 만드는 카드 게임입니다.

- **순례**에서 여섯 결투에 도전하고 각인을 모아 나만의 빌드를 완성하세요.
- **친구 대전**에서 방을 만들고 초대 링크를 공유하세요. 두 사람이 준비를 마치면 2승 선취 대전이 시작됩니다.

별도 설치 없이 브라우저에서 실행됩니다. 순례 기록은 플레이한 브라우저에 저장됩니다.

## 소스와 리소스

- [게임 클라이언트](client/)에 전투 규칙, 캐릭터 8종, 전용 각인 16종, 화면과 연출이 들어 있습니다.
- [대전 서버](api.js)는 방 생성과 입장, 턴 처리 및 대전 상태 저장을 담당합니다.
- [일러스트](client/assets/)는 전장, 카드, 초상화 등 4개 이미지 세트의 원본 PNG와 배포용 JPG입니다.
- [효과음 14종](sounds/)은 [Web Audio 코드](client/effects.js)로 렌더링한 48 kHz 모노 WAV입니다. 게임은 실행 중 직접 소리를 합성합니다. 노이즈가 들어간 소리는 재생할 때마다 조금씩 달라집니다.

## 로컬 실행

Node.js 24에서 저장소 루트로 이동해 실행하세요.

```sh
node build.cjs
node local-smoke.mjs
```

[로컬 게임](http://127.0.0.1:8123/)을 엽니다. 서로 다른 브라우저를 사용하면 한 PC에서 두 플레이어로 테스트할 수 있습니다. 로컬 서버는 방 정보를 메모리에 보관하며 종료하면 초기화됩니다. 인터넷 대전에는 상단 공개 플레이 링크를 사용하세요. 별도 서버 배포 시 R2 호환 저장소를 `BUCKET`으로 연결해야 합니다.

## 검증과 효과음 내보내기

```sh
node kit-test.cjs
node solo-test.cjs
node balance.cjs 6
```

브라우저 테스트와 WAV 재생성에만 Playwright가 필요합니다. 마지막 명령은 기존 WAV 파일을 갱신합니다.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node solo-browser.cjs
node export-sfx.cjs
```
