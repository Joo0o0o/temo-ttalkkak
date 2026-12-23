# temo 딸깍 개인정보처리방침

시행일: 2026-12-23 · 대상: 크롬 확장 프로그램 **temo 딸깍** v0.1.7

temo 딸깍은 한의사 주성수가 개인적으로 만든 무료 도구입니다. 아이밸런스 공식 제품이 아닙니다. 이 문서는 확장 프로그램이 어떤 정보를 다루고, 어디에 두고, 누구에게도 보내지 않는다는 점을 설명합니다.

처음 실행하면 이 내용의 요약을 확장 화면에서 먼저 보여 주고 **동의하고 시작**을 눌러야 사용할 수 있습니다. 동의하기 전에는 아이밸런스에 접속하지 않습니다. 안내 내용이 크게 바뀌면 다시 보여 주고 동의를 받습니다.

> **2026-12-23에 바로잡은 내용:** 이전 방침은 로그인 정보를 메모리에서만 쓴다고 적었지만, 실제로는 아이밸런스 사이트의 브라우저 저장 공간에도 넣습니다(2절). 조회하는 환자 정보의 항목도 빠져 있었습니다(1절). v0.1.5와 v0.1.6도 이 문서에 적은 방식으로 동작합니다. 정보를 다루는 방식이 바뀐 것이 아니라 설명을 실제에 맞게 고쳤습니다.

## 1. 다루는 정보

| 정보 | 어디서 | 왜 |
|---|---|---|
| 아이밸런스 주소 | 사용자가 입력 | 접속할 아이밸런스를 정하기 위해 |
| 아이밸런스 로그인 정보(인증 토큰) | 같은 크롬에 이미 로그인된 아이밸런스 탭 | 검사 목록을 조회하고, 리포트 화면을 로그인된 상태로 열기 위해. 비밀번호는 다루지 않습니다 |
| 로그인한 계정의 이름, 이메일, 역할 | 아이밸런스의 조회 응답 | 로그인이 유효한지 확인하기 위해. 내용은 쓰지 않습니다 |
| 전체 환자 목록과 환자별 검사 목록 | 아이밸런스의 조회 응답 | 선택한 달의 모아레 검사를 찾고, PDF 파일 이름과 결과 목록을 만들기 위해 |
| 모아레 검사 리포트(건강 정보) | 아이밸런스의 공식 리포트 화면 | 리포트를 PDF로 저장하기 위해 |

선택한 달의 검사를 찾기 위해 **등록된 환자 전체를 확인합니다.** 조회 응답에는 이름, 성별, 생년월일, 환자번호, 전화번호, 키, 검사일, 검사 종류, 검사 결과, 검사 파일의 이름과 경로가 들어 있습니다. 확장 프로그램이 목록을 만드는 데 쓰는 것은 이름, 검사일, 검사 종류, 환자·검사 식별번호입니다. 나머지는 쓰거나 저장하지 않습니다. 다만 공식 리포트에 인쇄되는 환자 정보와 검사 결과는 PDF에 그대로 들어갑니다.

## 2. 저장하는 곳

- **확장 프로그램 저장소:** 마지막에 입력한 **아이밸런스 주소**와 **동의 기록**만 저장합니다. 동의 기록은 어느 안내문에 동의했는지를 나타내는 숫자 하나이며, 날짜나 다른 정보는 담지 않습니다.
- **아이밸런스 사이트의 브라우저 저장 공간(localStorage):** 리포트 탭이 로그인된 상태로 열리도록, 리포트를 여는 아이밸런스 주소의 저장 공간에 **로그인 정보를 넣습니다.** 아이밸런스가 자기 로그인 정보를 두는 것과 같은 자리입니다. 화면이 기억하는 선택 값(환자 식별번호, 검사, 검사 종류, 메뉴 위치)도 바꾸거나 지웁니다. 이 값들은 이 컴퓨터의 크롬 안에 있고, **작업이 끝나도 지우지 않습니다.**
- **다운로드 폴더:** PDF와 `결과목록.csv`, `results.json`은 사용자가 작업을 시작했을 때 ZIP 파일 하나로 저장됩니다. ZIP에는 환자 이름과 검사일이 들어 있으니 병원 규정에 따라 보관·삭제해 주세요.
- **메모리:** 조회한 환자·검사 정보와 만든 PDF는 확장 화면이 열려 있는 동안 메모리에서만 쓰고, 확장 프로그램 저장소에 남기지 않습니다.
- **오류 기록 파일(.txt):** 사용자가 **오류 기록 받기** 버튼을 눌렀을 때만 다운로드 폴더에 만들어집니다. 이 파일에는 환자 이름, 검사일, 번호, 아이밸런스 주소가 들어가지 않습니다.

## 3. 보내거나 공유하지 않습니다

- 이 확장 프로그램은 **사용자가 입력한 아이밸런스 외의 어떤 서버와도 통신하지 않습니다.** 로그인 정보도 그 아이밸런스에만 보냅니다. 개발자 서버는 없습니다.
- 정보를 판매하거나 제3자(광고, 데이터 중개업체 등)에게 넘기지 않습니다. 광고와 이용 통계 수집도 없습니다.
- 사용자가 오류 기록 파일을 직접 오픈채팅에 보내는 경우에만 개발자가 그 내용을 봅니다.

## 4. 삭제

- 확장 프로그램을 삭제하면 저장된 아이밸런스 주소와 동의 기록도 함께 지워집니다.
- 아이밸런스 사이트의 저장 공간에 넣은 로그인 정보와 선택 값은 확장 프로그램을 삭제해도 남습니다. 크롬 설정에서 그 아이밸런스 주소의 **사이트 데이터를 삭제**하면 지워지며, 그 주소의 아이밸런스에 다시 로그인해야 합니다.
- 다운로드 폴더의 ZIP과 오류 기록 파일은 사용자가 직접 지웁니다.

## 5. Chrome 웹 스토어 사용자 데이터 정책

이 확장 프로그램이 얻은 정보의 사용은 제한적 사용(Limited Use) 요건을 포함한 Chrome 웹 스토어 사용자 데이터 정책을 따릅니다.

## 6. 변경과 문의

- 이 방침이 바뀌면 이 문서와 [변경 이력](CHANGELOG.md)에 날짜와 함께 적습니다.
- 문의: [GitHub 이슈](https://github.com/Joo0o0o/temo-ttalkkak/issues)

---

# temo 딸깍 Privacy Policy (English)

Effective: 2026-12-23 · Applies to the Chrome extension **temo 딸깍** v0.1.7.

temo 딸깍 is a free tool made personally by Seongsu Joo, a Korean medicine doctor. It is not an official iBalance product.

**Correction on 2026-12-23.** The previous policy said the sign-in token was used in memory only. In fact it is also placed in the iBalance site's own browser storage, and the list of queried patient fields was incomplete. Versions 0.1.5 and 0.1.6 work the way this document describes. The data practices did not change; the description was corrected.

**Notice and consent.** On first run the extension shows a summary of this policy inside its own page, and the user must click **동의하고 시작** (Agree and start) before using it. Nothing is requested from iBalance before consent. If the notice changes in substance, it is shown again and consent is asked again.

**Data it handles.**

- The iBalance address the user enters.
- The authentication token of the iBalance tab the user is already signed in to in the same Chrome. It is used to query the exam list and to open the report page signed in. Passwords are not handled.
- The signed-in account's name, email and role, returned by iBalance when the extension checks that the sign-in is valid. The contents are not used.
- The full patient list and each patient's exam list. All registered patients are checked to find the selected month's moire exams. The responses contain name, sex, birth date, patient number, phone number, height, exam dates, exam types, exam results, and exam file names and paths. The extension uses only the name, exam date, exam type and the patient and exam IDs to build the list. It does not use or store the rest.
- The official moire exam reports (health information), saved as PDF. Patient details and results printed on the official report appear in the PDF as they are.

**Where it is kept.**

- Extension storage: only the last iBalance address and a consent record (one number showing which notice was accepted; no date or other data).
- The iBalance site's own browser storage (localStorage): the extension places the token there, in the same place iBalance keeps its own sign-in, so that the report tab opens signed in. It also changes or clears the page's remembered selection (patient ID, exam, exam type, menu position). These values stay on this computer and are **not removed when the job ends**.
- Downloads folder: the PDFs, `결과목록.csv` and `results.json` in one ZIP when the user starts a job. The ZIP contains patient names and exam dates.
- Memory only: queried patient and exam data and the finished PDFs, while the extension page is open.
- An error log file is created only when the user clicks the error log button. It contains no patient names, exam dates, IDs or server address.

**No transfer or sharing.** The extension communicates only with the iBalance device the user enters, and the token is sent only there. There is no developer server, no advertising, no analytics, and no sale or transfer of data to third parties. The developer sees an error log only if the user sends the file.

**Deletion.** Removing the extension deletes the stored address and consent record. The token and selection values placed in the iBalance site's storage remain; delete that address's site data in Chrome settings to remove them, after which iBalance asks for sign-in again at that address. Files in the Downloads folder are deleted by the user.

**Limited Use.** The use of information received by this extension will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

**Contact.** [GitHub Issues](https://github.com/Joo0o0o/temo-ttalkkak/issues)
