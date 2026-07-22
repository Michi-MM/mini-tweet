const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const authView = document.getElementById("auth-view");
const appView = document.getElementById("app-view");
const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");
const authError = document.getElementById("auth-error");
const toggleModeLink = document.getElementById("toggle-mode");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const logoutBtn = document.getElementById("logout-btn");
const postForm = document.getElementById("post-form");
const postContent = document.getElementById("post-content");
const postError = document.getElementById("post-error");
const charCount = document.getElementById("char-count");
const timelineEl = document.getElementById("timeline");

let mode = "login"; // or "signup"

toggleModeLink.addEventListener("click", (e) => {
  e.preventDefault();
  mode = mode === "login" ? "signup" : "login";
  authTitle.textContent = mode === "login" ? "ログイン" : "新規登録";
  authSubmit.textContent = mode === "login" ? "ログイン" : "登録する";
  toggleModeLink.textContent = mode === "login" ? "新規登録はこちら" : "ログインはこちら";
  usernameInput.parentElement.classList.toggle("hidden", mode === "login");
  authError.textContent = "";
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authError.textContent = "";

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const { error } =
    mode === "login"
      ? await supabaseClient.auth.signInWithPassword({ email, password })
      : await supabaseClient.auth.signUp({
          email,
          password,
          options: { data: { username: usernameInput.value.trim() || email.split("@")[0] } },
        });

  if (error) {
    authError.textContent = error.message;
    return;
  }

  if (mode === "signup" && !(await supabaseClient.auth.getSession()).data.session) {
    authError.textContent = "確認メールを送信しました。メール内のリンクを開いてからログインしてください。";
  }
});

logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
});

postContent.addEventListener("input", () => {
  charCount.textContent = 280 - postContent.value.length;
});

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  postError.textContent = "";

  const {
    data: { user },
  } = await supabaseClient.auth.getUser();
  if (!user) return;

  const { error } = await supabaseClient
    .from("posts")
    .insert({ content: postContent.value.trim(), user_id: user.id });

  if (error) {
    postError.textContent = error.message;
    return;
  }

  postContent.value = "";
  charCount.textContent = "280";
  await loadTimeline();
});

async function loadTimeline() {
  const { data, error } = await supabaseClient
    .from("posts")
    .select("id, content, created_at, profiles(username)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    timelineEl.innerHTML = `<li class="error">${error.message}</li>`;
    return;
  }

  timelineEl.innerHTML = data
    .map(
      (post) => `
      <li class="tweet">
        <div class="tweet-header">
          <span class="tweet-username">@${escapeHtml(post.profiles?.username ?? "unknown")}</span>
          <time>${new Date(post.created_at).toLocaleString("ja-JP")}</time>
        </div>
        <div class="tweet-content">${escapeHtml(post.content)}</div>
      </li>`
    )
    .join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showAuthed(isAuthed) {
  authView.classList.toggle("hidden", isAuthed);
  appView.classList.toggle("hidden", !isAuthed);
  logoutBtn.classList.toggle("hidden", !isAuthed);
}

supabaseClient.auth.onAuthStateChange((_event, session) => {
  showAuthed(!!session);
  if (session) loadTimeline();
});

(async () => {
  const {
    data: { session: initialSession },
  } = await supabaseClient.auth.getSession();
  showAuthed(!!initialSession);
  if (initialSession) loadTimeline();
})();
