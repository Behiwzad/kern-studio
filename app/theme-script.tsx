/** Sets data-theme before first paint so there is no flash of the wrong theme. */
const script = `(()=>{try{var t=localStorage.getItem("kern-theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;if(sessionStorage.getItem("kern-intro"))document.documentElement.dataset.intro="seen";else sessionStorage.setItem("kern-intro","1")}catch(e){document.documentElement.dataset.theme="light"}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
