const categories = [
  { id: "overview", title: "Distro overview", commands: ["release", "package", "init", "filesystem"] },
  { id: "navigation", title: "Navigation", commands: ["ls", "cd", "pwd", "find"] },
  { id: "files", title: "Files & permissions", commands: ["cp", "mv", "chmod", "chown"] },
  { id: "packages", title: "Package management", commands: ["install", "update", "search", "remove"] },
  { id: "services", title: "Services", commands: ["start", "enable", "status", "logs"] },
  { id: "logs", title: "Logs & troubleshooting", commands: ["journalctl", "dmesg", "boot", "errors"] },
  { id: "users", title: "Users & permissions", commands: ["sudo", "chmod", "chown", "groups"] },
  { id: "shell", title: "Shell & text tools", commands: ["grep", "sed", "awk", "jq"] },
  { id: "processes", title: "Processes & performance", commands: ["top", "ps", "kill", "free"] },
  { id: "storage", title: "Disks & storage", commands: ["lsblk", "df", "mount", "smartctl"] },
  { id: "network", title: "Networking & Wi-Fi", commands: ["ip", "nmcli", "ping", "curl"] },
  { id: "ssh", title: "SSH & remote access", commands: ["ssh", "keygen", "copy", "tunnel"] },
  { id: "security", title: "Firewall & security", commands: ["ufw", "firewall", "SELinux", "audit"] },
  { id: "schedules", title: "Scheduling", commands: ["cron", "timer", "at"] },
  { id: "backup", title: "Archives & backup", commands: ["tar", "rsync", "borg", "rclone"] },
  { id: "system", title: "System & hardware", commands: ["uname", "lscpu", "lspci", "timedatectl"] },
  { id: "development", title: "Git & development", commands: ["git", "venv", "npm", "cargo"] },
  { id: "desktop", title: "Desktop & daily use", commands: ["clipboard", "screenshot", "ffmpeg", "shell"] },
  { id: "questions", title: "Help & troubleshooting", commands: ["man", "tldr", "status", "flow"] }
];

const sharedContent = {
  overview: [
    ["apt / pacman / dnf", "Debian uses apt, Arch uses pacman, and Fedora uses dnf"],
    ["systemd", "The init system and service manager on all three distros"],
    ["NetworkManager", "Common desktop network manager; Arch and Debian may use another tool"],
    ["Rolling or fixed release", "Arch is rolling, Debian uses stable releases, Fedora releases about every six months"]
  ],
  navigation: [
    ["ls -lah", "List files with sizes, hidden files, and permissions"],
    ["ls -lt / ls -lS", "Sort by modification time or size"],
    ["cd /path", "Change directory; cd - returns to the previous directory"],
    ["pwd", "Print the current directory"],
    ["find /path -name \"*.conf\"", "Find files by name"],
    ["find . -mtime -1", "Find files changed within the last day"],
    ["rg \"text\" dir", "Search file content with ripgrep"],
    ["fzf", "Fuzzily search filenames or command history"]
  ],
  files: [
    ["cp -a source destination", "Copy while preserving metadata"],
    ["mv source destination", "Move or rename"],
    ["mkdir -p dir", "Create a directory and missing parents"],
    ["rm -rf path", "Delete recursively; use with extreme care"],
    ["ln -s target link", "Create a symbolic link"],
    ["chmod u+x file", "Add executable permission for the owner"],
    ["chown -R user:group dir", "Recursively change owner and group"],
    ["getfacl file", "Inspect access control lists"],
    ["setfacl -m u:name:rw file", "Grant a named user an ACL permission"],
    ["chattr +i file", "Make a file immutable"],
    ["du -h --max-depth=1 | sort -h", "Find the largest immediate directories"]
  ],
  services: [
    ["systemctl start svc", "Start a service"],
    ["systemctl stop svc", "Stop a service"],
    ["systemctl restart svc", "Restart a service"],
    ["systemctl reload svc", "Reload configuration without a full restart"],
    ["systemctl enable --now svc", "Enable at boot and start now"],
    ["systemctl disable --now svc", "Disable at boot and stop now"],
    ["systemctl status svc", "Show status and recent log output"],
    ["systemctl list-units --type=service", "List loaded services"],
    ["systemctl --failed", "List failed units"],
    ["systemctl edit svc", "Create a safe drop-in override"],
    ["systemctl daemon-reload", "Reload unit files after editing"],
    ["systemctl cat svc", "Display a unit file"]
  ],
  logs: [
    ["journalctl -f", "Follow all journal logs live"],
    ["journalctl -u svc", "Show logs for one service"],
    ["journalctl -fu svc", "Follow one service"],
    ["journalctl -b", "Show logs from this boot"],
    ["journalctl --list-boots", "List recorded boots"],
    ["journalctl -p err", "Show errors and more severe messages"],
    ["journalctl --since \"1 hour ago\"", "Show logs from a time range"],
    ["dmesg -T", "Show timestamped kernel messages"],
    ["journalctl --disk-usage", "Show journal disk usage"],
    ["journalctl --vacuum-size=200M", "Reduce journal disk usage"]
  ],
  users: [
    ["useradd -m -s /bin/bash name", "Create a normal user with a home directory"],
    ["passwd name", "Set or change a password"],
    ["usermod -aG group name", "Add a user to a group"],
    ["usermod -l new old", "Rename an account"],
    ["userdel -r name", "Delete a user and their home"],
    ["id", "Show the current user and groups"],
    ["visudo", "Safely edit sudo configuration"],
    ["sudo -l", "List sudo permissions"],
    ["chage -M 90 name", "Set maximum password age"],
    ["umask 027", "Set a restrictive default permission mask"]
  ],
  shell: [
    ["grep -rni \"text\" dir", "Search recursively for text"],
    ["sed -i 's/old/new/g' file", "Replace text in a file"],
    ["awk -F: '{print $1}' /etc/passwd", "Print selected fields"],
    ["sort file | uniq -c | sort -rn", "Count and sort unique lines"],
    ["jq '.key' file.json", "Read JSON with jq"],
    ["tr -d '\\r'", "Remove Windows carriage returns"],
    ["cmd | tee file", "Print and save command output"],
    ["watch -n 2 cmd", "Run a command every two seconds"],
    ["history | grep keyword", "Search command history"],
    ["tldr cmd", "Show concise command examples"]
  ],
  processes: [
    ["top / htop / btop", "View live process usage"],
    ["ps aux", "List all processes"],
    ["pgrep -a name", "Find processes by name"],
    ["kill PID", "Terminate a process politely"],
    ["kill -9 PID", "Force-terminate a process"],
    ["nice -n 10 cmd", "Start with lower CPU priority"],
    ["free -h", "Show memory usage"],
    ["vmstat 1", "Watch memory, CPU, and I/O"],
    ["iotop", "View live disk I/O by process"],
    ["lsof -i :80", "Find the process using port 80"],
    ["timeout 30 cmd", "Run a command with a time limit"]
  ],
  storage: [
    ["lsblk -f", "List disks and filesystems"],
    ["df -h", "Show filesystem space"],
    ["df -i", "Show inode usage"],
    ["mount /dev/sdb1 /mnt", "Mount a filesystem"],
    ["umount /mnt", "Unmount a filesystem"],
    ["findmnt", "List mounted filesystems"],
    ["fdisk /dev/sdX", "Edit a disk partition table"],
    ["mkfs.ext4 /dev/sdX1", "Create an ext4 filesystem"],
    ["swapon --show", "List active swap"],
    ["smartctl -a /dev/sdX", "Read SMART disk health"],
    ["fstrim -av", "Trim SSD filesystems"],
    ["ncdu /", "Explore disk usage interactively"]
  ],
  network: [
    ["ip -br a", "List interfaces and addresses briefly"],
    ["ip route", "Show the routing table"],
    ["ping -c 4 host", "Test basic connectivity"],
    ["traceroute host", "Trace network hops"],
    ["dig domain", "Query DNS records"],
    ["resolvectl status", "Inspect DNS resolver configuration"],
    ["ss -tulpn", "List listening TCP/UDP ports"],
    ["curl -I url", "Inspect HTTP response headers"],
    ["nmcli device status", "Show NetworkManager devices"],
    ["nmcli device wifi list", "List nearby Wi-Fi networks"],
    ["nmcli device wifi connect SSID password PASS", "Connect to Wi-Fi"],
    ["nmtui", "Configure networks with a text UI"]
  ],
  ssh: [
    ["ssh user@host", "Connect to a remote server"],
    ["ssh -p 2222 user@host", "Connect on a custom port"],
    ["ssh-keygen -t ed25519 -C \"comment\"", "Generate an Ed25519 key"],
    ["ssh-copy-id user@host", "Copy a public key to a server"],
    ["scp file user@host:/path", "Copy a file over SSH"],
    ["sftp user@host", "Open an interactive file-transfer session"],
    ["ssh -L 8080:localhost:80 user@host", "Create a local port forward"],
    ["ssh -R 9000:localhost:3000 user@host", "Create a remote port forward"],
    ["ssh -J jump@host user@target", "Connect through a jump host"],
    ["ssh -vvv user@host", "Debug SSH connection problems"]
  ],
  schedules: [
    ["crontab -e", "Edit the current user's cron table"],
    ["30 2 * * 1 /path/script.sh", "Run a script at 02:30 every Monday"],
    ["*/5 * * * * cmd", "Run a command every five minutes"],
    ["@reboot cmd", "Run once after reboot"],
    ["systemctl enable --now backup.timer", "Enable a systemd timer"],
    ["systemctl list-timers", "List scheduled systemd timers"],
    ["systemd-analyze calendar \"*-*-* 02:00:00\"", "Validate a calendar schedule"],
    ["at now + 2 hours", "Schedule a one-off job"]
  ],
  backup: [
    ["tar -czf backup.tar.gz dir", "Create a gzip tar archive"],
    ["tar -tzf backup.tar.gz", "List an archive"],
    ["tar -xzf backup.tar.gz -C /dest", "Extract an archive"],
    ["rsync -avh src/ dest/", "Synchronize directories locally"],
    ["rsync -avz -e ssh src/ user@host:/dest/", "Synchronize to a remote host"],
    ["rsync -avh --delete src/ dest/", "Create an exact mirror; use carefully"],
    ["borg create repo::name dir", "Create a Borg backup archive"],
    ["restic backup dir", "Create a Restic backup"],
    ["rclone sync src remote:dest", "Synchronize to cloud storage"],
    ["sha256sum -c file.sha256", "Verify checksums"]
  ],
  system: [
    ["cat /etc/os-release", "Identify the operating system"],
    ["uname -r", "Show the kernel release"],
    ["lscpu", "Show CPU information"],
    ["free -h", "Show memory usage"],
    ["lspci -k", "List PCI devices and drivers"],
    ["lsusb", "List USB devices"],
    ["sensors", "Display temperature sensors"],
    ["timedatectl", "Show time and timezone status"],
    ["timedatectl set-timezone Africa/Johannesburg", "Set the timezone"],
    ["sysctl -a", "Inspect kernel runtime settings"],
    ["lsmod", "List loaded kernel modules"],
    ["uptime -p", "Show human-readable uptime"]
  ],
  development: [
    ["git status", "Show repository changes"],
    ["git add .", "Stage all changes"],
    ["git commit -m \"message\"", "Create a commit"],
    ["git log --oneline --graph", "View branch history"],
    ["git switch -c branch", "Create and switch to a branch"],
    ["git restore file", "Discard changes to a file"],
    ["git stash", "Temporarily store changes"],
    ["python3 -m venv env", "Create a Python virtual environment"],
    ["source env/bin/activate", "Activate a Python virtual environment"],
    ["npm install", "Install Node.js dependencies"],
    ["cargo build --release", "Build a Rust release binary"],
    ["make", "Build from a Makefile"]
  ],
  desktop: [
    ["xdg-open file", "Open a file with the default application"],
    ["wl-copy / wl-paste", "Clipboard tools for Wayland"],
    ["xclip -sel clip", "Copy to the X11 clipboard"],
    ["grim -g \"$(slurp)\" out.png", "Capture an area on Wayland"],
    ["scrot -s", "Capture an area on X11"],
    ["ffmpeg -i in.mp4 out.mkv", "Convert a video"],
    ["ffmpeg -i in.mp4 -vn out.mp3", "Extract audio"],
    ["pdftotext file.pdf", "Extract text from a PDF"],
    ["fc-cache -fv", "Refresh the font cache"],
    ["echo $XDG_SESSION_TYPE", "Check whether the session is X11 or Wayland"]
  ],
  questions: [
    ["man cmd", "Open a command manual"],
    ["cmd --help", "Show a command's built-in help"],
    ["apropos keyword", "Search manual page descriptions"],
    ["tldr cmd", "Show quick community examples"],
    ["systemctl status svc", "Diagnose a failing service"],
    ["journalctl -u svc -n 50", "Read recent service logs"],
    ["ip a", "Check interface addresses"],
    ["ping 1.1.1.1", "Test routing before testing DNS"],
    ["dig google.com", "Test DNS resolution"],
    ["df -h", "Check disk space"],
    ["lsof +L1", "Find deleted files still held open"],
    ["systemd-analyze blame", "Find slow boot units"]
  ]
};

const distroData = {
  debian: {
    name: "Debian",
    accent: "#2da44e",
    content: {
      navigation: [
        ["ls -lah", "List files with sizes, hidden files, and permissions"],
        ["cd /path/to/directory", "Change the current directory"],
        ["pwd", "Print the current directory"],
        ["find /path -name \"name\"", "Find files or directories by name"]
      ],
      files: [
        ["cp -r source destination", "Copy files or directories"],
        ["mv source destination", "Move or rename files"],
        ["chmod 755 file", "Set file permissions"],
        ["chown user:group file", "Change file owner and group"]
      ],
      packages: [
        ["sudo apt update", "Refresh package indexes"],
        ["sudo apt upgrade", "Upgrade installed packages"],
        ["sudo apt full-upgrade", "Upgrade while handling obsolete dependencies"],
        ["sudo apt install package", "Install a package"],
        ["sudo apt install -y package", "Install without confirmation prompts"],
        ["sudo apt remove package", "Remove a package"],
        ["sudo apt purge package", "Remove a package and configuration"],
        ["sudo apt autoremove", "Remove unused dependencies"],
        ["apt search keyword", "Search available packages"],
        ["apt show package", "Show remote package details"],
        ["dpkg -s package", "Show installed package status"],
        ["dpkg -L package", "List files installed by a package"],
        ["dpkg -S /path", "Find which package owns a file"],
        ["apt-mark hold package", "Prevent a package from upgrading"],
        ["sudo apt --fix-broken install", "Repair broken package dependencies"],
        ["sudo apt clean", "Clear downloaded package archives"]
      ],
      system: [
        ["ps aux", "List running processes"],
        ["systemctl status service", "Check a service status"],
        ["df -h", "Show disk usage"],
        ["free -h", "Show memory usage"]
      ],
      wifi: [
        ["nmcli device status", "Show network device status"],
        ["nmcli device wifi list", "Scan for Wi-Fi networks"],
        ["nmcli device wifi connect SSID", "Connect to a Wi-Fi network"],
        ["nmcli connection show", "List saved connections"]
      ],
      network: [
        ["ip link", "List network interfaces"],
        ["ip addr", "Show IP addresses"],
        ["ip route", "Show the routing table"],
        ["sudo ip link set eth0 up", "Enable an interface"]
      ],
      security: [
            ["sudo ufw enable", "Enable UFW"],
            ["sudo ufw status verbose", "Show firewall status and rules"],
            ["sudo ufw allow 22/tcp", "Allow SSH through the firewall"],
            ["sudo ufw limit ssh", "Rate-limit SSH connections"],
            ["aa-status", "Show AppArmor status and profiles"],
            ["aa-enforce /path/profile", "Enforce an AppArmor profile"],
            ["lynis audit system", "Run a system security audit"],
            ["sudo rkhunter --check", "Check for rootkits"],
            ["aide --check", "Check file-integrity database"],
            ["gpg --full-generate-key", "Generate a GPG key"],
            ["sha256sum -c file.sha256", "Verify a file checksum"],
            ["sudo systemctl status ssh", "Check the Debian SSH service"]
      ],
      questions: [
        ["command --help", "Read quick command help"],
        ["man command", "Open the command manual"],
        ["history | grep keyword", "Find a previously used command"]
      ]
    }
  },
  fedora: {
    name: "Fedora",
    accent: "#ef6c00",
    content: {
      navigation: [
        ["ls -lah", "List files with sizes, hidden files, and permissions"],
        ["cd /path/to/directory", "Change the current directory"],
        ["pwd", "Print the current directory"],
        ["find /path -name \"name\"", "Find files or directories by name"]
      ],
      files: [
        ["cp -r source destination", "Copy files or directories"],
        ["mv source destination", "Move or rename files"],
        ["chmod 755 file", "Set file permissions"],
        ["chown user:group file", "Change file owner and group"]
      ],
      packages: [
        ["sudo dnf update", "Refresh metadata and upgrade packages"],
        ["sudo dnf install package", "Install a package"],
        ["sudo dnf install -y package", "Install without confirmation prompts"],
        ["dnf search keyword", "Search available packages"],
        ["dnf info package", "Show package details"],
        ["sudo dnf remove package", "Remove a package"],
        ["sudo dnf reinstall package", "Reinstall a package"],
        ["dnf autoremove", "Remove unused dependencies"],
        ["rpm -qi package", "Show installed package information"],
        ["rpm -ql package", "List files owned by a package"],
        ["rpm -qf /path", "Find which package owns a file"],
        ["dnf history", "View package transaction history"],
        ["dnf history undo N", "Undo a package transaction"],
        ["dnf clean all", "Clear cached package data"],
        ["dnf versionlock add package", "Hold a package version"],
        ["sudo dnf system-upgrade download --releasever=N", "Download a release upgrade"]
      ],
      system: [
        ["ps aux", "List running processes"],
        ["systemctl status service", "Check a service status"],
        ["df -h", "Show disk usage"],
        ["free -h", "Show memory usage"]
      ],
      wifi: [
        ["nmcli device status", "Show network device status"],
        ["nmcli device wifi list", "Scan for Wi-Fi networks"],
        ["nmcli device wifi connect SSID", "Connect to a Wi-Fi network"],
        ["nmcli connection show", "List saved connections"]
      ],
      network: [
        ["ip link", "List network interfaces"],
        ["ip addr", "Show IP addresses"],
        ["ip route", "Show the routing table"],
        ["sudo ip link set eth0 up", "Enable an interface"]
      ],
      security: [
        ["sudo systemctl enable --now firewalld", "Enable and start firewalld"],
        ["sudo firewall-cmd --state", "Check firewall status"],
        ["sudo firewall-cmd --permanent --add-service=ssh", "Allow SSH permanently"],
        ["sudo firewall-cmd --reload", "Reload permanent firewall rules"],
        ["firewall-cmd --list-all", "List active firewall rules"],
        ["getenforce / sestatus", "Check SELinux mode and status"],
        ["setenforce 0", "Temporarily switch SELinux to permissive mode"],
        ["restorecon -Rv /path", "Restore default SELinux file labels"],
        ["semanage port -a -t http_port_t -p tcp 8080", "Allow a custom SELinux HTTP port"],
        ["ausearch -m avc -ts recent", "Read recent SELinux denials"],
        ["lynis audit system", "Run a system security audit"]
      ],
      questions: [
        ["command --help", "Read quick command help"],
        ["man command", "Open the command manual"],
        ["dnf info package", "Inspect package details"]
      ]
    }
  },
  arch: {
    name: "Arch Linux",
    accent: "#1793d1",
    content: {
      navigation: [
        ["ls -lah", "List files with sizes, hidden files, and permissions"],
        ["cd /path/to/directory", "Change the current directory"],
        ["pwd", "Print the current directory"],
        ["find /path -name \"name\"", "Find files or directories by name"]
      ],
      files: [
        ["cp -r source destination", "Copy files or directories"],
        ["mv source destination", "Move or rename files"],
        ["chmod 755 file", "Set file permissions"],
        ["chown user:group file", "Change file owner and group"]
      ],
      packages: [
        ["sudo pacman -Syu", "Update package indexes and upgrade packages"],
        ["sudo pacman -S package", "Install a package"],
        ["sudo pacman -S --needed package", "Install only when not already installed"],
        ["pacman -Ss keyword", "Search available packages"],
        ["pacman -Si package", "Show remote package details"],
        ["sudo pacman -R package", "Remove a package"],
        ["sudo pacman -Rns package", "Remove package and unused dependencies"],
        ["pacman -Q", "List installed packages"],
        ["pacman -Qe", "List explicitly installed packages"],
        ["pacman -Ql package", "List files installed by a package"],
        ["pacman -Qo /path", "Find which package owns a file"],
        ["pacman -Sc", "Clean old package caches"],
        ["yay -S package", "Install an AUR package with yay"],
        ["paru -S package", "Install an AUR package with paru"],
        ["pacman -U package.pkg.tar.zst", "Install a local package file"],
        ["pacdiff", "Review and merge .pacnew configuration files"]
      ],
      system: [
        ["ps aux", "List running processes"],
        ["systemctl status service", "Check a service status"],
        ["df -h", "Show disk usage"],
        ["free -h", "Show memory usage"]
      ],
      wifi: [
        ["nmcli device status", "Show network device status"],
        ["nmcli device wifi list", "Scan for Wi-Fi networks"],
        ["nmcli device wifi connect SSID", "Connect to a Wi-Fi network"],
        ["iwctl station wlan0 scan", "Scan with iwd"]
      ],
      network: [
        ["ip link", "List network interfaces"],
        ["ip addr", "Show IP addresses"],
        ["ip route", "Show the routing table"],
        ["sudo ip link set eth0 up", "Enable an interface"]
      ],
      security: [
        ["sudo systemctl enable --now ufw", "Enable and start UFW"],
        ["sudo ufw status verbose", "Show firewall status and rules"],
        ["sudo ufw allow 22/tcp", "Allow incoming SSH"],
        ["sudo ufw limit ssh", "Rate-limit SSH connections"],
        ["nft list ruleset", "List current nftables rules"],
        ["fail2ban-client status", "Check fail2ban status"],
        ["fail2ban-client status sshd", "Check the SSH jail"],
        ["lynis audit system", "Run a system security audit"],
        ["rkhunter --check", "Check for rootkits"],
        ["gpg --full-generate-key", "Generate a GPG key"],
        ["sha256sum -c file.sha256", "Verify a file checksum"],
        ["sudo systemctl status sshd", "Check the Arch SSH service"]
      ],
      questions: [
        ["command --help", "Read quick command help"],
        ["man command", "Open the command manual"],
        ["pacman -Si package", "Inspect package details"]
      ]
    }
  }
};

const app = document.querySelector("#app");
const homeTemplate = document.querySelector("#home-template");

function renderHome() {
  app.replaceChildren(homeTemplate.content.cloneNode(true));
  document.title = "Linux CheatSheets";
}

function renderDistro(key) {
  const distro = distroData[key];
  if (!distro) {
    location.hash = "/";
    return;
  }

  document.documentElement.style.setProperty("--accent", distro.accent);
  document.title = `${distro.name} Cheat Sheet`;

  app.innerHTML = `
    <div class="cheatsheet-shell">
      <aside class="sidebar">
        <a class="back-link" href="#/">← All distributions</a>
        <h2>${distro.name}</h2>
        <nav class="sidebar-nav" aria-label="${distro.name} cheat sheet sections">
          <span>Loading reference...</span>
        </nav>
      </aside>
      <article class="content">
        <header class="content-header">
          <div>
            <h1>${distro.name}</h1>
            <p>Linux command cheat sheet</p>
          </div>
          <button class="download-button" type="button" id="download-pdf">Download full PDF</button>
        </header>
        <div class="search-wrap">
          <input id="command-search" type="search" placeholder="Search commands..." aria-label="Search commands">
        </div>
        <div class="markdown-loading">Loading the complete Linux reference...</div>
      </article>
    </div>
  `;

  document.querySelector("#download-pdf").addEventListener("click", () => window.print());
  loadMarkdown(key);
}

async function loadMarkdown(key) {
  try {
    const response = await fetch("Linux%20Cheatsheet%20Debian%2C%20Arch%2C%20Fedora.md");
    if (!response.ok) throw new Error(`Reference could not be loaded (${response.status})`);
    const markdown = await response.text();
    const sections = parseMarkdownSections(markdown);
    const content = document.querySelector(".content");
    content.querySelector(".markdown-loading")?.remove();
    content.insertAdjacentHTML("beforeend", sections.map(section =>
      `<section class="markdown-section sheet-section" id="${slugify(section.title)}" data-search="${escapeHtml(section.body.toLowerCase())}">
        <h2>${escapeHtml(section.title)}</h2>
        ${parseMarkdownBody(section.body, key)}
      </section>`
    ).join(""));

    document.querySelector(".sidebar-nav").innerHTML = sections.map(section =>
      (() => {
        const slug = slugify(section.title);
        return `<div class="sidebar-section">
          <a href="#/${key}/${slug}">${escapeHtml(section.title)}</a>
          <button class="section-download" type="button" data-section="${slug}" title="Download ${escapeHtml(section.title)} PDF" aria-label="Download ${escapeHtml(section.title)} PDF">PDF</button>
        </div>`;
      })()
    ).join("");

    setupSectionNav();
    setupSearch();
    setupSectionDownloads(key);
    prepareSectionPrint();
    const hashSection = location.hash.match(/^#\/[^/]+\/(.+)$/)?.[1];
    if (hashSection) requestAnimationFrame(() => document.getElementById(hashSection)?.scrollIntoView());
  } catch (error) {
    document.querySelector(".markdown-loading").textContent = error.message;
  }
}

function parseMarkdownSections(markdown) {
  const lines = markdown.replace(/^\uFEFF/, "").split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      if (current) sections.push(current);
      current = { title: heading[1].replace(/^\d+\.\s*/, ""), body: "" };
    } else if (current) {
      current.body += `${line}\n`;
    }
  }
  if (current) sections.push(current);
  return sections;
}

function parseMarkdownBody(markdown, key) {
  const lines = markdown.split("\n");
  let html = "";
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index++;
      continue;
    }
    if (line.startsWith("```")) {
      const code = [];
      index++;
      while (index < lines.length && !lines[index].startsWith("```")) {
        code.push(lines[index]);
        index++;
      }
      index++;
      html += `<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`;
      continue;
    }
    if (line.startsWith("|")) {
      const table = [];
      while (index < lines.length && lines[index].startsWith("|")) {
        table.push(lines[index]);
        index++;
      }
      html += parseMarkdownTable(table, key);
      continue;
    }
    if (/^###\s+/.test(line)) {
      html += `<h3>${escapeHtml(line.replace(/^###\s+/, ""))}</h3>`;
      index++;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      html += "<ul>";
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) {
        html += `<li>${formatInline(lines[index].replace(/^[-*]\s+/, ""))}</li>`;
        index++;
      }
      html += "</ul>";
      continue;
    }
    if (/^\d+\.\s+\*\*/.test(line)) {
      html += `<p>${formatInline(line)}</p>`;
      index++;
      continue;
    }
    html += `<p>${formatInline(line)}</p>`;
    index++;
  }
  return html;
}

function parseMarkdownTable(rows, key) {
  if (rows.length < 2) return "";
  const parsed = rows
    .map(row => row.replace(/^\s*\|\s*/, "").replace(/\s*\|\s*$/, "").split("|").map(cell => cell.trim()))
    .filter(row => row.some(cell => cell && !/^:?-+:?$/.test(cell)));
  if (!parsed.length) return "";

  let keep = parsed[0].map((_, column) => column);
  const headers = parsed[0].map(cell => cell.toLowerCase());
  const distroIndex = headers.findIndex(header => header === (key === "arch" ? "arch" : key));
  if (headers.includes("debian") && headers.includes("arch") && headers.includes("fedora")) {
    keep = [0, distroIndex >= 0 ? distroIndex : 1];
  }

  const headerHtml = keep.map(column => `<th>${formatInline(parsed[0][column] || "")}</th>`).join("");
  const bodyHtml = parsed.slice(1).map(row =>
    `<tr>${keep.map(column => `<td>${formatInline(row[column] || "")}</td>`).join("")}</tr>`
  ).join("");
  return `<table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`;
}

function formatInline(text) {
  let escaped = escapeHtml(text);
  escaped = escaped.replace(/`([^`]+)`/g, "<code>$1</code>");
  escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  escaped = escaped.replace(/_([^_]+)_/g, "<em>$1</em>");
  return escaped;
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function setupSearch() {
  const input = document.querySelector("#command-search");
  input.addEventListener("input", () => {
    const term = input.value.trim().toLowerCase();
    document.querySelectorAll(".markdown-section").forEach(section => {
      section.classList.toggle("hidden", Boolean(term) && !section.textContent.toLowerCase().includes(term));
    });
  });
}

function setupSectionNav() {
  const links = [...document.querySelectorAll(".sidebar-nav a")];
  links.forEach(link => link.addEventListener("click", () => {
    links.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  }));
}

function setupSectionDownloads(key) {
  document.querySelectorAll(".section-download").forEach(button => {
    button.addEventListener("click", () => {
      const section = button.dataset.section;
      const url = `${location.pathname}?print=${encodeURIComponent(section)}#/${key}/${section}`;
      window.open(url, "_blank", "noopener");
    });
  });
}

function prepareSectionPrint() {
  const section = new URLSearchParams(location.search).get("print");
  if (!section) return;

  document.body.classList.add("section-print");
  document.querySelectorAll(".markdown-section").forEach(item => {
    item.classList.toggle("print-target", item.id === section);
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => window.print());
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  if (hash === "/") {
    document.documentElement.style.removeProperty("--accent");
    renderHome();
    return;
  }
  const match = hash.match(/^\/(debian|fedora|arch)(?:\/(.+))?$/);
  if (match) {
    renderDistro(match[1]);
    if (match[2]) {
      requestAnimationFrame(() => document.getElementById(match[2])?.scrollIntoView());
    }
  } else {
    renderHome();
  }
}

window.addEventListener("hashchange", route);
route();
