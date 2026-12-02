(function () {
  "use strict";

  const expectedHash = "2869327fa00112d0f7f4417afe8742e99e6c68c1587a16e6d343a9c4feab2043";
  const storageKey = "remote-sensing-offline-access";

  document.documentElement.classList.add("auth-locked");

  const style = document.createElement("style");
  style.textContent = `
    html.auth-locked body > :not(#site-auth-gate) { display: none !important; }
    #site-auth-gate {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #f1f3eb;
      color: #173d38;
      font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    }
    #site-auth-gate .auth-card {
      width: min(420px, 100%);
      padding: 34px;
      border: 1px solid #ccd6cc;
      border-radius: 18px;
      background: #fffefa;
      box-shadow: 0 24px 70px rgba(23, 61, 56, .12);
    }
    #site-auth-gate h1 { margin: 0; font-size: 26px; }
    #site-auth-gate p { margin: 10px 0 22px; color: #61766f; line-height: 1.7; }
    #site-auth-gate label { display: block; margin-bottom: 8px; font-size: 13px; font-weight: 650; }
    #site-auth-gate input {
      width: 100%;
      height: 46px;
      padding: 0 13px;
      border: 1px solid #b9c9bd;
      border-radius: 9px;
      background: white;
      color: #173d38;
      font: inherit;
      outline: none;
    }
    #site-auth-gate input:focus { border-color: #1e6958; box-shadow: 0 0 0 3px rgba(30, 105, 88, .14); }
    #site-auth-gate button {
      width: 100%;
      height: 46px;
      margin-top: 14px;
      border: 0;
      border-radius: 9px;
      background: #174d43;
      color: white;
      font: 650 14px/1 system-ui, sans-serif;
      cursor: pointer;
    }
    #site-auth-gate .auth-error { min-height: 22px; margin: 10px 0 0; color: #a43d31; font-size: 13px; }
  `;
  document.head.appendChild(style);

  if (sessionStorage.getItem(storageKey) === expectedHash) {
    document.documentElement.classList.remove("auth-locked");
    return;
  }

  async function hash(value) {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function showGate() {
    const gate = document.createElement("div");
    gate.id = "site-auth-gate";
    gate.innerHTML = `
      <form class="auth-card">
        <h1>访问验证</h1>
        <p>请输入访问密码以查看遥感信息服务演示。</p>
        <label for="site-auth-password">密码</label>
        <input id="site-auth-password" name="password" type="password" autocomplete="current-password" required autofocus>
        <button type="submit">进入网站</button>
        <p class="auth-error" role="alert" aria-live="polite"></p>
      </form>
    `;

    const form = gate.querySelector("form");
    const input = gate.querySelector("input");
    const error = gate.querySelector(".auth-error");

    form.addEventListener("submit", async event => {
      event.preventDefault();
      error.textContent = "正在验证…";
      const enteredHash = await hash(input.value);

      if (enteredHash === expectedHash) {
        sessionStorage.setItem(storageKey, expectedHash);
        document.documentElement.classList.remove("auth-locked");
        gate.remove();
        return;
      }

      input.value = "";
      input.focus();
      error.textContent = "密码错误，请重试。";
    });

    document.body.appendChild(gate);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showGate, { once: true });
  } else {
    showGate();
  }
})();
