# temo 딸깍 개인정보처리방침

시행일: 2026-12-21 · 대상: 크롬 확장 프로그램 **temo 딸깍** (v0.1.5 이후. 첫 실행 동의 화면은 v0.1.6부터)

temo 딸깍은 한의사 주성수가 개인적으로 만든 무료 도구입니다. 아이밸런스 공식 제품이 아닙니다. 이 문서는 확장 프로그램이 어떤 정보를 다루고, 어디에 두고, 누구에게도 보내지 않는다는 점을 설명합니다.

처음 실행하면 이 내용의 요약을 확장 화면에서 먼저 보여 주고 **동의하고 시작**을 눌러야 사용할 수 있습니다. 동의하기 전에는 아이밸런스에 접속하지 않습니다.

## 1. 다루는 정보

| 정보 | 어디서 | 왜 |
|---|---|---|
| 아이밸런스 주소 | 사용자가 입력 | 접속할 아이밸런스를 정하기 위해 |
| 아이밸런스 로그인 정보(인증 토큰) | 같은 크롬에 이미 로그인된 아이밸런스 화면 | 그 달의 검사 목록과 리포트를 조회하기 위해. 비밀번호는 다루지 않습니다 |
| 환자 이름, 검사일 | 아이밸런스 | PDF 파일 이름과 결과 목록을 만들기 위해 |
| 모아레 검사 리포트(건강 정보) | 아이밸런스의 공식 리포트 화면 | 리포트를 PDF로 저장하기 위해 |

## 2. 저장하는 곳

- 확장 프로그램 저장소에는 **마지막에 입력한 아이밸런스 주소**와 **동의 기록**만 저장합니다. 동의 기록은 동의했는지만 나타내는 숫자 1이며, 날짜나 다른 정보는 담지 않습니다.
- PDF와 `결과목록.csv`는 사용자가 작업을 시작했을 때 **이 컴퓨터의 다운로드 폴더에 ZIP 파일로** 저장됩니다. ZIP에는 환자 이름이 들어 있으니 병원 규정에 따라 보관·삭제해 주세요.
- 로그인 정보와 리포트 내용은 작업하는 동안 메모리에서만 쓰고, 확장 프로그램 저장소에 남기지 않습니다.
- 오류 기록 파일(.txt)은 사용자가 **오류 기록 받기** 버튼을 눌렀을 때만 다운로드 폴더에 만들어집니다. 이 파일에는 환자 이름, 검사일, 번호, 아이밸런스 주소가 들어가지 않습니다.

## 3. 보내거나 공유하지 않습니다

- 이 확장 프로그램은 **사용자가 입력한 아이밸런스 주소 외의 어떤 서버와도 통신하지 않습니다.** 개발자 서버도 없습니다.
- 정보를 판매하거나 제3자(광고, 데이터 중개업체 등)에게 넘기지 않습니다. 광고와 이용 통계 수집도 없습니다.
- 사용자가 오류 기록 파일을 직접 오픈채팅에 보내는 경우에만 개발자가 그 내용을 봅니다.

## 4. 삭제

- 확장 프로그램을 삭제하면 저장된 아이밸런스 주소와 동의 기록도 함께 지워집니다.
- 다운로드 폴더의 ZIP과 오류 기록 파일은 사용자가 직접 지웁니다.

## 5. Chrome 웹 스토어 사용자 데이터 정책

이 확장 프로그램이 얻은 정보의 사용은 제한적 사용(Limited Use) 요건을 포함한 Chrome 웹 스토어 사용자 데이터 정책을 따릅니다.

## 6. 변경과 문의

- 이 방침이 바뀌면 이 문서와 [변경 이력](CHANGELOG.md)에 날짜와 함께 적습니다.
- 문의: [GitHub 이슈](https://github.com/Joo0o0o/temo-ttalkkak/issues)

---

# temo 딸깍 Privacy Policy (English)

Effective: 2026-12-21 · Applies to the Chrome extension **temo 딸깍** (v0.1.5 and later; the first-run consent screen from v0.1.6).

temo 딸깍 is a free tool made personally by Seongsu Joo, a Korean medicine doctor. It is not an official iBalance product.

**Notice and consent.** On first run the extension shows a summary of this policy inside its own page, and the user must click **동의하고 시작** (Agree and start) before using it. Nothing is requested from iBalance before consent.

**Data it handles.** The iBalance address the user enters; the authentication token of the iBalance page the user is already signed in to in the same Chrome (no passwords); patient names and exam dates; and the official moire exam reports (health information). These are used only to save the selected month's reports as PDF files in one ZIP.

**Where it is kept.** The extension stores only the last iBalance address and a consent flag (the number 1, recording only that the user agreed; no date or other data). The PDFs and the result list are saved as a ZIP in the user's Downloads folder when the user starts a job. The token and report contents are used in memory during the job and are not stored by the extension. An error log file is created only when the user clicks the error log button; it contains no patient names, exam dates, IDs or server address.

**No transfer or sharing.** The extension communicates only with the iBalance address the user enters. There is no developer server, no advertising, no analytics, and no sale or transfer of data to third parties.

**Deletion.** Removing the extension deletes the stored address and consent flag. Files in the Downloads folder are deleted by the user.

**Limited Use.** The use of information received by this extension will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

**Contact.** [GitHub Issues](https://github.com/Joo0o0o/temo-ttalkkak/issues)
