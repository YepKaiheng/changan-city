using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("长安不是一天建成的")]
[assembly: AssemblyProduct("长安不是一天建成的")]
[assembly: AssemblyVersion("1.5.0.0")]
[assembly: AssemblyFileVersion("1.5.0.0")]

internal static class Entry {
    internal static readonly string Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ChanganCity");
    internal static readonly string Lib = Path.Combine(Root, "platform", "1.0.4402.50");
    internal static readonly string Site = Path.Combine(Root, "game");
    internal static string[] libraries = { "Microsoft.Web.WebView2.Core", "Microsoft.Web.WebView2.WinForms" };

    static void WriteContent(string folder, string name) {
        using (var input = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using (var output = new FileStream(Path.Combine(folder, name), FileMode.Create, FileAccess.Write, FileShare.None)) {
            input.CopyTo(output);
        }
    }
    static Assembly FindAssembly(object sender, ResolveEventArgs e) {
        string name = new AssemblyName(e.Name).Name;
        if (Array.IndexOf(libraries, name) < 0) return null;
        return Assembly.LoadFrom(Path.Combine(Lib, name + ".dll"));
    }
    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool first;
        using(var mutex = new Mutex(true, @"Local\ChanganCity.Desktop", out first)) {
            if (!first) {
                MessageBox.Show("长安已在运行，请回到原窗口继续游戏。","长安");
                return;
            }
            try {
                Directory.CreateDirectory(Lib);
                Directory.CreateDirectory(Site);
                foreach (var name in libraries) WriteContent(Lib, name + ".dll");
                WriteContent(Lib, "WebView2Loader.dll");
                WriteContent(Lib, "LICENSE.txt");
                WriteContent(Lib, "NOTICE.txt");
                WriteContent(Site, "index.html");
                AppDomain.CurrentDomain.AssemblyResolve += FindAssembly;
                Run();
            } catch (Exception e) {
                MessageBox.Show("长安未能启动。\n" + e.Message, "长安", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Run() {
        using (var window = new TownWindow()) Application.Run(window);
    }
}

internal sealed class TownWindow : Form {
    const string Page = "https://changan.example/index.html";
    readonly WebView2 view = new WebView2();
    bool full, closing, flushed;
    FormWindowState previous;
    public TownWindow() {
        Text = "长安不是一天建成的";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(33,60,68);
        var bounds = Screen.PrimaryScreen.WorkingArea;
        Size = new Size(Math.Min(bounds.Width,1440), Math.Min(bounds.Height,900));
        MinimumSize = new Size(640,460);
        WindowState = FormWindowState.Maximized;
        view.Dock = DockStyle.Fill;
        view.DefaultBackgroundColor = BackColor;
        Controls.Add(view);
        Shown += Start;
        FormClosing += SaveOnExit;
    }
    async void Start(object sender, EventArgs args) {
        try {
            CoreWebView2Environment.SetLoaderDllFolderPath(Entry.Lib);
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Entry.Root, "Profile"));
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            var core = view.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsWebMessageEnabled = true;
            core.Settings.AreHostObjectsAllowed = false;
            core.SetVirtualHostNameToFolderMapping("changan.example", Entry.Site, CoreWebView2HostResourceAccessKind.Deny);
            core.NewWindowRequested += (s,e) => e.Handled = true;
            core.NavigationStarting += (s,e) => e.Cancel = !e.Uri.Equals(Page, StringComparison.OrdinalIgnoreCase);
            core.PermissionRequested += (s,e) => e.State = CoreWebView2PermissionState.Deny;
            core.WebMessageReceived += (s,e) => {
                if (e.Source != Page || e.WebMessageAsJson != "\"fullscreen\"") return;
                if (!full) {
                    previous = WindowState;
                    WindowState = FormWindowState.Normal;
                    FormBorderStyle = FormBorderStyle.None;
                    WindowState = FormWindowState.Maximized;
                } else {
                    WindowState = FormWindowState.Normal;
                    FormBorderStyle = FormBorderStyle.Sizable;
                    WindowState = previous;
                }
                full = !full;
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "addEventListener('keydown',e=>{if(e.key==='F11'&&!e.repeat){e.preventDefault();chrome.webview.postMessage('fullscreen')}})");
            core.Navigate(Page);
            view.Focus();
        } catch (WebView2RuntimeNotFoundException) {
            if(MessageBox.Show("请先安装 Microsoft Edge WebView2 运行时。要打开微软下载页吗？", "长安", MessageBoxButtons.YesNo) == DialogResult.Yes)
                System.Diagnostics.Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");
            Close();
        } catch(Exception e) {
            if (!IsDisposed) { MessageBox.Show(e.Message, "长安启动失败"); Close(); }
        }
    }
    async void SaveOnExit(object sender, FormClosingEventArgs e) {
        if (flushed || view.CoreWebView2 == null || e.CloseReason == CloseReason.WindowsShutDown) return;
        e.Cancel = true;
        if (closing) return;
        closing = true;
        try {
            var operation = view.CoreWebView2.ExecuteScriptAsync("window.dispatchEvent(new Event('pagehide'))");
            await System.Threading.Tasks.Task.WhenAny(operation, System.Threading.Tasks.Task.Delay(1500));
        } catch (Exception) { /* 游戏在月末和每次操作后也会保存。 */ }
        flushed = true;
        if (!IsDisposed) BeginInvoke((Action)Close);
    }
}
