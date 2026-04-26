/**
 * 스마트 학급 관리 시스템 - Google Apps Script 엔트리포인트
 *
 * [배포 방법]
 * 1. 이 프로젝트의 모든 .gs / .html 파일을 GAS 편집기에 붙여넣기
 * 2. 배포 > 새 배포 > 웹 앱으로 배포
 * 3. 실행 권한: 나, 액세스 권한: 모든 사용자
 */

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('스마트 학급 관리 시스템')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * GAS 템플릿 include 헬퍼
 * index.html 에서 <?!= include('파일명') ?> 형태로 사용
 */
function include(filename) {
  return HtmlService.createTemplateFromFile(filename).evaluate().getContent();
}
