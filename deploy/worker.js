// learn 사이트 배포용 Cloudflare Worker.
// 정적 파일(HTML, 노트)은 Cloudflare가 바로 내주고, 파일이 없는 주소만 여기로 와요.
// rhiejaebaek.xyz/learn/... 로 들어온 요청은 앞의 /learn 을 떼고 같은 파일을 찾아 줘요.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/learn') return Response.redirect(url.origin + '/learn/', 301);
    if (url.pathname.startsWith('/learn/')) {
      url.pathname = url.pathname.slice('/learn'.length);
      return env.ASSETS.fetch(new Request(url, request));
    }
    return env.ASSETS.fetch(request);
  },
};
