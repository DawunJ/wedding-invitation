# 모바일 청첩장

`index.html`을 브라우저로 열면 바로 보입니다. 설치나 빌드는 필요 없습니다.

| 바꿀 것 | 파일 |
| --- | --- |
| 예고편이 끝나고 본편이 열리는 때 | `config.js`의 `opensAt` |
| 이름, 날짜, 인사말, 예식장, 우리의 순간 이야기, 전세버스, 맺음말, 계좌, 안내사항 | `config.js` |
| 사진 | `images/`에 넣고 `config.js`의 `photos`에 파일 이름 적기 |
| 카카오톡 공유 미리보기 | `index.html`의 `og:` 태그, `images/og.jpg` |
| 캘린더 파일 | `wedding.ics` |
| 색, 글꼴, 여백 | `style.css` |
| 리본, 종이 질감 | `images/ribbon.webp`, `images/ribbon-untie.webp`, 예고편용 `images/ribbon-band.webp`와 `images/ribbon-bow.webp`, `images/paper.jpg` |

## 예고편과 본편

`opensAt`에 적은 때까지는 예고편만 보이고, 그 뒤에는 같은 주소에서 본편이 열립니다. 내 컴퓨터에서 본편을 미리 보려면 `opensAt: ""`로 바꿔서 열어 보고, 올리기 전에 날짜를 되돌립니다.

예고편은 화면만 가립니다. 올린 파일은 주소를 아는 사람이 볼 수 있으니 사진과 계좌번호는 공개 직전에 올립니다.

글꼴은 KoPubWorld 바탕체(문화체육관광부, 한국출판인회의)에서 필요한 글자만 골라 가볍게 만든 수정본입니다. 약관은 `fonts/LICENSE.md`에 있습니다.
