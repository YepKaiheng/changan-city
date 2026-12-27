#define Game "长安不是一天建成的"
#define Repo "https://github.com/YepKaiheng/changan-city"
#define GameVersion GetVersionNumbersString("..\dist\ChanganCity.exe")
#define PublicVersion RemoveFileExt(GameVersion)

[Setup]
AppId=YepKaiheng.ChanganCity
AppName={#Game}
AppVersion={#PublicVersion}
AppPublisher=YepKaiheng
AppPublisherURL={#Repo}
AppSupportURL={#Repo}/issues
AppUpdatesURL={#Repo}/releases
AppMutex=Local\ChanganCity.Desktop
DefaultDirName={localappdata}\Programs\ChanganCity
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableWelcomePage=no
DisableReadyPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
MinVersion=10.0
VersionInfoVersion={#GameVersion}
VersionInfoDescription={#Game} 安装程序
VersionInfoCompany=YepKaiheng
SetupIconFile=..\changan.ico
UninstallDisplayIcon={app}\ChanganCity.exe
UninstallDisplayName={#Game}
WizardStyle=modern
WizardImageFile=welcome.png
WizardSmallImageFile=
Compression=lzma2/max
SolidCompression=yes
OutputDir=..\dist
OutputBaseFilename=ChanganCity-Setup
SetupLogging=no

[Languages]
Name: "zh"; MessagesFile: "{#Deps}\ChineseSimplified.isl"

[Messages]
WelcomeLabel1={#Game}
WelcomeLabel2=开元元年三月，春回长安。%n沿街建起第一座民居，迎新住户入城。%n%n版本 {#PublicVersion}  ·  Windows 64 位%n仅为当前用户安装，可离线游玩。%n%n安装后可从开始菜单启动。重新安装会保留原有存档。
ClickNext=点击「立即安装」开始。
ButtonNext=立即安装(&I)
ButtonInstall=立即安装(&I)
FinishedHeadingLabel=长安城已备好
FinishedLabel=初次入城，选择「跟着学」即可一步步熟悉营建和城务。%n%n游戏会自动保存。也可以在设置中导出存档，带到另一台电脑上继续游玩。
ConfirmUninstall=确定要卸载「%1」吗？%n%n本机的游戏存档会保留。
UninstalledAll=已卸载「%1」，本机存档已保留。

[Files]
Source: "{#Deps}\MicrosoftEdgeWebView2Setup.exe"; Flags: dontcopy
Source: "..\dist\ChanganCity.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\dist\ChanganCity.html"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\{#Game}"; Filename: "{app}\{code:GameFile}"; IconFilename: "{app}\ChanganCity.exe"; WorkingDir: "{app}"
Name: "{userdesktop}\{#Game} · 古城营建记"; Filename: "{app}\{code:GameFile}"; IconFilename: "{app}\ChanganCity.exe"; WorkingDir: "{app}"; Check: WantDesktop

[Run]
Filename: "{app}\{code:GameFile}"; Description: "立即进入长安"; WorkingDir: "{app}"; Flags: postinstall shellexec nowait skipifsilent

[Code]
const
  WebViewKey = 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
var
  DesktopOption: TNewCheckBox;
  BrowserMode: Boolean;

procedure InitializeWizard;
begin
  DesktopOption := TNewCheckBox.Create(WizardForm);
  DesktopOption.Parent := WizardForm.WelcomePage;
  DesktopOption.Caption := '在桌面创建快捷方式';
  DesktopOption.Checked := True;
  DesktopOption.Left := WizardForm.WelcomeLabel2.Left;
  DesktopOption.Width := WizardForm.WelcomeLabel2.Width;
  DesktopOption.Height := ScaleY(24);
  DesktopOption.Top := WizardForm.WelcomePage.ClientHeight - ScaleY(48);
  WizardForm.WelcomeLabel2.Height := DesktopOption.Top - WizardForm.WelcomeLabel2.Top - ScaleY(6);
end;

function WantDesktop: Boolean;
begin
  Result := DesktopOption.Checked;
end;

function GameFile(Param: String): String;
begin
  if BrowserMode then Result := 'ChanganCity.html'
  else Result := 'ChanganCity.exe';
end;

function HasRuntimeAt(Root: Integer): Boolean;
var
  V: String;
begin
  Result := RegQueryStringValue(Root, WebViewKey, 'pv', V) and (V <> '') and (V <> '0.0.0.0');
end;

function HasRuntime: Boolean;
begin
  Result := HasRuntimeAt(HKLM32) or HasRuntimeAt(HKCU);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  ExitCode: Integer;
begin
  Result := '';
  BrowserMode := not IsDotNetInstalled(net48, 0);
  if not BrowserMode and not HasRuntime then begin
    if SuppressibleMsgBox('桌面版需要 Microsoft Edge WebView2 运行时。现在联网安装这个微软组件吗？' + #13#10#13#10 +
        '选「否」即可使用离线网页版。网页版与桌面版的存档相互独立。',
        mbConfirmation, MB_YESNO, IDNO) = IDYES then begin
      WizardForm.PreparingLabel.Caption := '正在安装 Microsoft Edge WebView2，请稍候…';
      try
        ExtractTemporaryFile('MicrosoftEdgeWebView2Setup.exe');
        Exec(ExpandConstant('{tmp}\MicrosoftEdgeWebView2Setup.exe'), '/silent /install',
          '', SW_HIDE, ewWaitUntilTerminated, ExitCode);
      except
        Log('WebView2: ' + GetExceptionMessage);
      end;
    end;
    BrowserMode := not HasRuntime;
  end;
  if BrowserMode then Log('Using the bundled browser edition.');
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if (CurPageID = wpFinished) and BrowserMode then begin
    WizardForm.FinishedLabel.Caption := '桌面组件尚未就绪，快捷方式将使用默认浏览器打开离线网页版。建议使用 Edge 或 Chrome。' + #13#10#13#10 +
        '网页版存档保存在当前浏览器中。若要改用桌面版，请先在游戏设置中导出存档，补齐组件后再重新安装。';
  end;
end;
