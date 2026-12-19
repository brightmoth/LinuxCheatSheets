# Linux Cheatsheet: Debian, Arch and Fedora

By Icarus. Commands for general users, power users and server admins. Same on all three distros unless a column says otherwise. Replace `pkg`, `svc`, `/dev/sdX` and similar placeholders with your own values.

**Colour key for printing:** Debian = green, Arch = blue, Fedora = orange.

## 1. Distro Overview

|  | **Debian** | **Arch** | **Fedora** |
| --- | --- | --- | --- |
| Family | Debian (Ubuntu, Mint, Pop!\_OS) | Independent (Manjaro, EndeavourOS, CachyOS) | Red Hat (RHEL, Rocky, Alma, CentOS Stream) |
| Release model | Stable, fixed releases (about every 2 years) | Rolling | Fixed, about every 6 months |
| Package format | `.deb` | `.pkg.tar.zst` | `.rpm` |
| Package manager | `apt` (`dpkg` low-level) | `pacman` (AUR via `yay` or `paru`) | `dnf` (`rpm` low-level) |
| Default firewall tool | none (`ufw` or `nftables` installable) | none (`nftables` or `ufw` installable) | `firewalld` |
| Mandatory access control | AppArmor | none by default | SELinux |
| Admin group | `sudo` | `wheel` | `wheel` |
| Init system | systemd | systemd | systemd |
| Default network manager | ifupdown or NetworkManager | none, you pick one | NetworkManager |
| Repo config | `/etc/apt/sources.list` and `sources.list.d/` | `/etc/pacman.conf`, `/etc/pacman.d/mirrorlist` | `/etc/yum.repos.d/` |
| Default filesystem | ext4 | your choice (ext4 common) | Btrfs (Workstation), XFS (Server) |
| Default bootloader | GRUB | your choice (GRUB, systemd-boot) | GRUB |
| Installer | Debian Installer | manual or `archinstall` | Anaconda |
| Best for | Servers, stability | Learning, full control, latest software | Newer software with solid defaults, RHEL skills |

## 2. Package Management

| Task | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| Refresh package index | `apt update` | `pacman -Sy` (never alone, see notes) | `dnf check-update` (auto-refreshes) |
| Upgrade everything | `apt upgrade` or `apt full-upgrade` | `pacman -Syu` | `dnf upgrade` |
| Install | `apt install pkg` | `pacman -S pkg` | `dnf install pkg` |
| Install without prompts | `apt install -y pkg` | `pacman -S --noconfirm pkg` | `dnf install -y pkg` |
| Reinstall | `apt reinstall pkg` | `pacman -S pkg` | `dnf reinstall pkg` |
| Remove | `apt remove pkg` | `pacman -R pkg` | `dnf remove pkg` |
| Remove plus config files | `apt purge pkg` | `pacman -Rns pkg` | `dnf remove pkg` |
| Remove unused dependencies | `apt autoremove` | `pacman -Rns $(pacman -Qdtq)` | `dnf autoremove` |
| Search repos | `apt search term` | `pacman -Ss term` | `dnf search term` |
| Package info (remote) | `apt show pkg` | `pacman -Si pkg` | `dnf info pkg` |
| Package info (installed) | `dpkg -s pkg` | `pacman -Qi pkg` | `rpm -qi pkg` |
| List installed | `apt list --installed` or `dpkg -l` | `pacman -Q` | `dnf list installed` or `rpm -qa` |
| List explicitly installed | `apt-mark showmanual` | `pacman -Qe` | `dnf repoquery --userinstalled` |
| List upgradable | `apt list --upgradable` | `checkupdates` (pacman-contrib) | `dnf check-update` |
| Files a package installed | `dpkg -L pkg` | `pacman -Ql pkg` | `rpm -ql pkg` |
| Which package owns a file | `dpkg -S /path` | `pacman -Qo /path` | `rpm -qf /path` |
| Which package provides a command | `apt-file search name` | `pacman -F name` | `dnf provides */name` |
| Show dependencies | `apt depends pkg` | `pactree pkg` | `dnf repoquery --requires pkg` |
| Show reverse dependencies | `apt rdepends pkg` | `pactree -r pkg` | `dnf repoquery --whatrequires pkg` |
| Install a local file | `apt install ./x.deb` | `pacman -U x.pkg.tar.zst` | `dnf install ./x.rpm` |
| Download only | `apt download pkg` | `pacman -Sw pkg` | `dnf download pkg` |
| Clean cache | `apt clean` | `pacman -Sc` (`paccache -r` keeps last 3) | `dnf clean all` |
| Hold or pin a version | `apt-mark hold pkg` | `IgnorePkg` in `pacman.conf` | `dnf versionlock add pkg` |
| Release hold | `apt-mark unhold pkg` | remove from `IgnorePkg` | `dnf versionlock delete pkg` |
| Transaction history | `/var/log/apt/history.log` | `/var/log/pacman.log` | `dnf history` |
| Undo a transaction | manual downgrade | downgrade from cache with `pacman -U` | `dnf history undo N` |
| Downgrade a package | `apt install pkg=version` | `pacman -U /var/cache/pacman/pkg/pkg-old.pkg.tar.zst` | `dnf downgrade pkg` |
| Install build toolchain | `apt install build-essential` | `pacman -S base-devel` | `dnf group install development-tools` |
| List package groups | `tasksel --list-tasks` | `pacman -Sg` | `dnf group list` |
| Verify installed files | `debsums pkg` | `pacman -Qkk pkg` | `rpm -V pkg` |
| Fix broken installs | `apt --fix-broken install`, `dpkg --configure -a` | reinstall with `pacman -S pkg` | `dnf distro-sync` |
| Add third-party repo | add file in `sources.list.d/` plus key in `/etc/apt/keyrings/` | add section to `pacman.conf` and `pacman-key --recv-keys` | `dnf config-manager addrepo --from-repofile=URL` |
| Enable extra repos | enable `contrib` and `non-free` in sources | enable `multilib` and `extra` in `pacman.conf` | install RPM Fusion release RPMs |
| Automatic updates | `unattended-upgrades` | none (manual, by design) | `dnf-automatic` |
| Release upgrade | edit sources, then `apt full-upgrade` | none, it is rolling | `dnf system-upgrade download --releasever=N` then `dnf system-upgrade reboot` |
| Rank mirrors | `netselect-apt` | `reflector --latest 20 --sort rate --save /etc/pacman.d/mirrorlist` | `fastestmirror=True` in `dnf.conf` |
| Refresh signing keys | `apt-key` is deprecated, use keyrings | `pacman-key --init`, `pacman-key --populate` | `rpm --import KEYURL` |

**Notes**

- **Arch:** never run `pacman -Sy pkg` without a full upgrade. It causes partial upgrades, which are unsupported and can break the system. Use `pacman -Syu pkg`. Read the Arch news page before big upgrades. AUR packages: `yay -S pkg` or `paru -S pkg`, and read the PKGBUILD first. Manual AUR build: `git clone URL`, `cd` into it, `makepkg -si`. Merge `.pacnew` config files with `pacdiff`.
- **Fedora:** Fedora 41 and newer use `dnf5`. Most commands are the same, but check `dnf --version`. Flatpak is preinstalled for desktop apps.
- **Debian:** `apt` is for interactive use and `apt-get` is for scripts. Extra repos go in `/etc/apt/sources.list.d/`. Newer Debian uses `.sources` (deb822) files.
- **Universal apps on all three:** Flatpak (`flatpak install flathub app`, `flatpak run app`, `flatpak update`), AppImage (`chmod +x app.AppImage`, run it), Snap (works but is not common outside Ubuntu).

## 3. Service Management (systemd, same on all three)

| Task | Command |
| --- | --- |
| Start, stop, restart | `systemctl start svc`, `systemctl stop svc`, `systemctl restart svc` |
| Reload config without restart | `systemctl reload svc` |
| Enable at boot | `systemctl enable svc` |
| Enable and start now | `systemctl enable --now svc` |
| Disable (and stop) | `systemctl disable --now svc` |
| Status | `systemctl status svc` |
| Is it running, is it enabled | `systemctl is-active svc`, `systemctl is-enabled svc` |
| List running services | `systemctl list-units --type=service` |
| List all installed unit files | `systemctl list-unit-files` |
| List enabled services | `systemctl list-unit-files --state=enabled` |
| List failed units | `systemctl --failed` |
| Reload unit files after editing | `systemctl daemon-reload` |
| Edit a unit safely (drop-in) | `systemctl edit svc` |
| Edit the full unit | `systemctl edit --full svc` |
| Show a unit file | `systemctl cat svc` |
| Show dependencies | `systemctl list-dependencies svc` |
| Mask (block completely) | `systemctl mask svc`, `systemctl unmask svc` |
| Boot targets | `systemctl get-default`, `systemctl set-default multi-user.target` |
| Switch target now | `systemctl isolate rescue.target` |
| Reboot, power off, suspend | `systemctl reboot`, `systemctl poweroff`, `systemctl suspend` |
| Timers | `systemctl list-timers` |
| Sockets | `systemctl list-sockets` |
| Boot time analysis | `systemd-analyze`, `systemd-analyze blame`, `systemd-analyze critical-chain` |
| User services (no root) | `systemctl --user enable --now svc` |
| Keep user services after logout | `loginctl enable-linger username` |
| Sessions | `loginctl list-sessions`, `loginctl terminate-session N` |
| Resource usage per unit | `systemd-cgtop` |

**Unit file locations:** `/etc/systemd/system/` (yours), `/usr/lib/systemd/system/` (package-provided, `/lib/systemd/system/` on older Debian), `~/.config/systemd/user/` (user units).

**Minimal service unit** (`/etc/systemd/system/myapp.service`):

```
[Unit]
Description=My App
After=network.target

[Service]
ExecStart=/usr/bin/python3 /opt/myapp/app.py
WorkingDirectory=/opt/myapp
User=myapp
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Then run `systemctl daemon-reload` and `systemctl enable --now myapp`.

**Service name differences**

| Service | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| SSH server | `ssh` | `sshd` | `sshd` |
| Apache | `apache2` | `httpd` | `httpd` |
| Nginx | `nginx` | `nginx` | `nginx` |
| MariaDB | `mariadb` | `mariadb` | `mariadb` |
| PostgreSQL | `postgresql` | `postgresql` | `postgresql` |
| Cron | `cron` | `cronie` | `crond` |
| Firewall | `ufw` or `nftables` | `nftables` or `ufw` | `firewalld` |
| Network | `networking` or `NetworkManager` | `NetworkManager`, `systemd-networkd` | `NetworkManager` |
| Time sync | `systemd-timesyncd` or `chrony` | `systemd-timesyncd` | `chronyd` |
| Docker | `docker` | `docker` | `docker` (or Podman) |
| Samba | `smbd`, `nmbd` | `smb`, `nmb` | `smb`, `nmb` |
| NFS | `nfs-kernel-server` | `nfs-server` | `nfs-server` |

## 4. Logs and Troubleshooting

| Task | Command |
| --- | --- |
| All logs, follow live | `journalctl -f` |
| One service | `journalctl -u svc` |
| Follow one service | `journalctl -fu svc` |
| Last N lines | `journalctl -u svc -n 50` |
| Since boot, previous boot | `journalctl -b`, `journalctl -b -1` |
| List boots | `journalctl --list-boots` |
| Time range | `journalctl --since "1 hour ago"`, `journalctl --until "2026-12-19 10:00"` |
| Errors and worse only | `journalctl -p err` |
| By user or PID | `journalctl _UID=1000`, `journalctl _PID=123` |
| Search text | `journalctl -g "pattern"` |
| Output as JSON | `journalctl -o json-pretty` |
| Kernel messages | `dmesg -T`, `journalctl -k` |
| Journal disk usage | `journalctl --disk-usage` |
| Shrink journal | `journalctl --vacuum-time=7d`, `journalctl --vacuum-size=200M` |
| Login history | `last`, `lastb` (failed), `lastlog` |
| Classic log files | `/var/log/syslog` and `auth.log` (Debian), `/var/log/messages` and `secure` (Fedora), journal only on Arch |
| Package logs | `/var/log/apt/`, `/var/log/pacman.log`, `/var/log/dnf.log` |
| Rotate logs | `logrotate /etc/logrotate.conf`, configs in `/etc/logrotate.d/` |
| Send a test log line | `logger "hello"` |
| Audit log | `ausearch`, `aureport` (auditd) |

## 5. Users, Groups and Permissions

### User management

| Task | Command |
| --- | --- |
| Add user | `useradd -m -s /bin/bash name` (Debian also has friendlier `adduser name`) |
| Add system user (no login) | `useradd -r -s /usr/sbin/nologin name` |
| Set password | `passwd name` |
| Modify user | `usermod -aG group name` (add to group), `usermod -s /bin/zsh name`, `usermod -l new old` |
| Delete user | `userdel -r name` |
| Lock, unlock | `passwd -l name`, `passwd -u name` |
| Add, delete group | `groupadd g`, `groupdel g` |
| Remove user from group | `gpasswd -d name group` |
| Who am I, my groups | `whoami`, `id`, `groups` |
| Who is logged in | `who`, `w` |
| Switch user | `su - name`, `sudo -i`, `sudo -u name cmd` |
| Edit sudoers safely | `visudo`, drop-ins in `/etc/sudoers.d/` |
| List sudo rights | `sudo -l` |
| Password aging | `chage -l name`, `chage -M 90 name` |
| Force password change | `chage -d 0 name` |
| Account files | `/etc/passwd`, `/etc/shadow`, `/etc/group`, `/etc/skel` |
| Kill a user’s session | `pkill -u name` |

**Giving sudo rights:** `usermod -aG sudo name` on Debian, `usermod -aG wheel name` on Arch and Fedora. On Arch, uncomment the `%wheel` line with `visudo`. Log out and in for group changes to apply.

### File permissions

| Task | Command |
| --- | --- |
| Change mode | `chmod 755 file`, `chmod u+x file`, `chmod -R go-w dir` |
| Change owner | `chown user:group file`, `chown -R user: dir` |
| Change group only | `chgrp group file` |
| Default permission mask | `umask`, `umask 027` |
| Special bits | `chmod u+s` (setuid), `chmod g+s` (setgid), `chmod +t` (sticky) |
| Find setuid files | `find / -perm -4000 -type f 2>/dev/null` |
| ACLs | `getfacl file`, `setfacl -m u:name:rw file`, `setfacl -x u:name file` |
| Immutable flag | `chattr +i file`, `lsattr file` |

**Number table:** r=4, w=2, x=1. 755 = rwxr-xr-x, 644 = rw-r--r--, 600 = rw-------, 700 = rwx------, 750 = rwxr-x---, 1777 = sticky world-writable (like `/tmp`).

## 6. Files and Navigation

| Task | Command |
| --- | --- |
| List | `ls -lah`, `ls -lt` (by time), `ls -lS` (by size), `tree`, `tree -L 2` |
| Change, print directory | `cd`, `cd -`, `cd ~`, `pwd` |
| Copy, move, delete | `cp -r`, `cp -a` (preserve all), `mv`, `rm -rf` (careful), `mkdir -p`, `rmdir` |
| Create empty file, update time | `touch file` |
| Links | `ln -s target link` (symlink), `ln target link` (hard) |
| Resolve a link | `readlink -f link`, `realpath path` |
| View files | `cat`, `less`, `head -n 20`, `tail -n 20`, `tail -f` |
| File type, metadata | `file`, `stat` |
| Find by name | `find / -name "*.conf"`, `find . -iname "*.JPG"` |
| Find by size, age, owner | `find / -size +100M`, `find . -mtime -1`, `find / -user name` |
| Find and act | `find . -name "*.log" -exec rm {} \;` |
| Fast filename search | `locate name` (update with `updatedb`) |
| Command location | `which cmd`, `type cmd`, `whereis cmd` |
| Disk usage of a folder | `du -sh dir`, `du -h --max-depth=1 \| sort -h` |
| Compare files | `diff a b`, `diff -u a b`, `cmp a b`, `vimdiff a b` |
| Directory compare | `diff -rq dir1 dir2` |
| Secure delete | `shred -u file` |
| Rename many files | `rename 's/old/new/' *` (Debian), `mmv`, or a loop |
| Fuzzy find | `fzf`, `fd name`, `rg text` (ripgrep) |
| Open file with default app | `xdg-open file` |
| Standard directories | `/etc` config, `/var` data and logs, `/home` users, `/opt` extra software, `/usr` programs, `/tmp` temporary, `/srv` served data, `/proc` and `/sys` kernel info, `/dev` devices, `/mnt` and `/media` mounts, `/boot` kernel |

## 7. Text Processing and Shell

| Tool | Common use |
| --- | --- |
| `grep` | `grep -rni "text" dir`, `-v` (invert), `-E` (regex), `-c` (count), `-l` (file names only), `-w` (whole word), `-A3 -B3` (context) |
| `sed` | `sed -i 's/old/new/g' file`, `sed -n '5,10p' file`, `sed '/pattern/d' file` |
| `awk` | `awk '{print $1}' file`, `awk -F: '{print $1}' /etc/passwd`, `awk '{s+=$1} END {print s}' file` |
| `cut` | `cut -d, -f1,3 file` |
| `sort`, `uniq` | `sort -u`, `sort -n`, `sort -k2`, `sort file \| uniq -c \| sort -rn` |
| `wc` | `wc -l file`, `wc -w file` |
| `tr` | `tr a-z A-Z`, `tr -d '\r'` |
| `tee` | `cmd \| tee file`, `cmd \| tee -a file` (append) |
| `xargs` | `find . -name "*.tmp" \| xargs rm`, `xargs -P4` (parallel) |
| `jq` | `jq '.key' file.json`, `jq -r '.[].name' file.json` |
| `column` | `column -t file` (align columns) |
| `paste`, `join` | merge files side by side, join on a field |
| `head`, `tail` | `head -n 5`, `tail -n +2` (skip header) |
| `rev`, `tac` | reverse characters, reverse line order |
| `comm` | compare two sorted files |
| `base64` | `base64 file`, `base64 -d` |
| `watch` | `watch -n 2 cmd` (repeat every 2 seconds) |
| `yq`, `xmllint` | YAML and XML equivalents of jq |

**Shell essentials**

- Redirects: `>` overwrite, `>>` append, `2>` errors, `2>&1` both to same place, `&>` both (bash), `< file` input, `/dev/null` to discard.
- Pipes: `cmd1 | cmd2`. Chain with `&&` (if success), `||` (if fail), `;` (always).
- Variables: `$VAR`, `export VAR=x`, `echo $?` (last exit code), `$(cmd)` (command substitution), `env`, `printenv`.
- Quotes: `'single'` is literal, `"double"` expands variables.
- Globs: `*` any, `?` one character, `[abc]` set, `{a,b,c}` brace expansion.
- History: `history`, `!!` (last command), `!$` (last argument), `Ctrl+R` (search).
- Shortcuts: `Ctrl+C` stop, `Ctrl+D` exit, `Ctrl+L` clear, `Ctrl+A` line start, `Ctrl+E` line end, `Ctrl+W` delete word, `Tab` complete.
- Jobs: `cmd &`, `jobs`, `fg`, `bg`, `Ctrl+Z`, `nohup cmd &`, `disown`.
- Aliases: `alias ll='ls -lah'`, save in `~/.bashrc`, reload with `source ~/.bashrc`.
- PATH: `echo $PATH`, `export PATH=$PATH:~/bin`.
- Scripts: first line `#!/bin/bash`, then `chmod +x script.sh`, run with `./script.sh`. Use `set -euo pipefail` for safer scripts.
- Script syntax: `if [ -f file ]; then ... fi`, `for i in 1 2 3; do ... done`, `while read line; do ... done < file`.
- Terminal multiplexers: `tmux new -s name`, `tmux attach -t name`, `tmux ls`, `Ctrl+B D` detach, `Ctrl+B %` split vertical, `Ctrl+B "` split horizontal. `screen` is the older alternative.
- Editors: `nano` (`Ctrl+O` save, `Ctrl+X` exit), `vim` (`i` insert, `Esc`, `:wq`, `:q!`, `/search`, `dd`, `yy`, `p`, `u` undo).
- Help: `man cmd`, `cmd --help`, `info`, `tldr cmd`, `apropos keyword`, `man -k keyword`.

## 8. Processes and Performance

| Task | Command |
| --- | --- |
| Live view | `top`, `htop`, `btop` |
| Process list | `ps aux`, `ps -ef`, `ps aux \| grep name`, `pstree -p` |
| Find a PID | `pidof name`, `pgrep -a name` |
| Kill | `kill PID`, `kill -9 PID`, `killall name`, `pkill name` |
| Priority | `nice -n 10 cmd`, `renice -n 5 -p PID` |
| Memory | `free -h`, `vmstat 1`, `cat /proc/meminfo` |
| CPU and load | `uptime`, `mpstat -P ALL 1`, `lscpu` |
| Disk I/O | `iostat -x 1`, `iotop` |
| Open files, ports by process | `lsof -p PID`, `lsof -i :80`, `lsof +D /dir` |
| System calls | `strace -p PID`, `strace -f cmd` |
| Library calls | `ltrace cmd` |
| Process detail | `cat /proc/PID/status`, `ls -l /proc/PID/fd` |
| Limits | `ulimit -a`, `/etc/security/limits.conf` |
| Run in background after logout | `nohup cmd &`, `setsid cmd`, or `tmux` |
| Schedule a one-off job | `at now + 5 minutes`, `atq`, `atrm N` |
| Network usage per process | `nethogs`, `iftop` |
| Out-of-memory events | `journalctl -k \| grep -i oom` |
| Performance summary | `sar` (sysstat), `dstat`, `glances` |
| Run command with timeout | `timeout 30 cmd` |
| Memory cgroups and limits | `systemd-run --scope -p MemoryMax=1G cmd` |

**Signals:** `SIGTERM` (15, polite stop), `SIGKILL` (9, force), `SIGHUP` (1, reload), `SIGINT` (2, Ctrl+C), `SIGSTOP` (19, pause), `SIGCONT` (18, resume). List all with `kill -l`.

**Load average:** three numbers for 1, 5 and 15 minutes. A healthy system stays below the number of CPU cores (`nproc`).

## 9. Disks, Filesystems and Storage

| Task | Command |
| --- | --- |
| List block devices | `lsblk`, `lsblk -f`, `blkid` |
| Free space | `df -h`, `df -i` (inodes) |
| Mount, unmount | `mount /dev/sdb1 /mnt`, `umount /mnt`, `umount -l /mnt` (lazy) |
| What is mounted | `findmnt`, `mount \| column -t` |
| Persistent mounts | `/etc/fstab` (use UUIDs, test with `mount -a`) |
| Partition | `fdisk /dev/sdX`, `gdisk`, `parted`, `cfdisk` |
| Make filesystem | `mkfs.ext4 /dev/sdX1`, `mkfs.xfs`, `mkfs.btrfs`, `mkfs.vfat`, `mkswap` |
| Label | `e2label`, `xfs_admin -L`, `fatlabel` |
| Check, repair (unmounted) | `fsck /dev/sdX1`, `xfs_repair`, `btrfs check` |
| Resize | `resize2fs /dev/sdX1`, `xfs_growfs /mnt` (XFS grows only), `growpart /dev/sdX 1` |
| Tune ext4 | `tune2fs -l /dev/sdX1`, `tune2fs -m 1 /dev/sdX1` |
| Swap | `swapon --show`, `swapon /dev/sdX`, `swapoff`, `mkswap /swapfile` |
| Create swap file | `fallocate -l 4G /swapfile`, `chmod 600 /swapfile`, `mkswap /swapfile`, `swapon /swapfile` |
| SMART health | `smartctl -a /dev/sdX`, `smartctl -t short /dev/sdX` (package `smartmontools`) |
| NVMe health | `nvme smart-log /dev/nvme0` |
| Disk usage explorer | `ncdu /` |
| Clone, image | `dd if=src of=dst bs=4M status=progress` (double-check targets) |
| Rescue a failing disk | `ddrescue src dst log` |
| Speed test | `hdparm -tT /dev/sdX`, `fio` |
| Wipe signatures | `wipefs -a /dev/sdX` |
| TRIM (SSD) | `fstrim -av`, `systemctl enable --now fstrim.timer` |
| Mount ISO | `mount -o loop file.iso /mnt` |
| Write ISO to USB | `dd if=file.iso of=/dev/sdX bs=4M status=progress conv=fsync` |
| Mount network share | `mount -t nfs host:/share /mnt`, `mount -t cifs //host/share /mnt -o user=name` |

**Filesystem types:** ext4 (general, default on Debian), XFS (large files, default on Fedora Server), Btrfs (snapshots, default on Fedora Workstation), F2FS (flash), ZFS (third-party, needs extra packages), tmpfs (RAM), NTFS and exFAT (via `ntfs-3g` and `exfatprogs`), vfat (EFI partition).

**LVM**

- Create: `pvcreate /dev/sdb`, `vgcreate vg0 /dev/sdb`, `lvcreate -L 20G -n data vg0`, then `mkfs.ext4 /dev/vg0/data`
- Inspect: `pvs`, `vgs`, `lvs`, `pvdisplay`, `vgdisplay`, `lvdisplay`
- Grow: `lvextend -r -L +5G /dev/vg0/data` (the `-r` resizes the filesystem too)
- Add a disk to a group: `vgextend vg0 /dev/sdc`
- Snapshot: `lvcreate -s -L 5G -n snap /dev/vg0/data`
- Remove: `lvremove`, `vgremove`, `pvremove`

**Software RAID (mdadm)**

- Create: `mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc`
- Status: `cat /proc/mdstat`, `mdadm --detail /dev/md0`
- Save config: `mdadm --detail --scan >> /etc/mdadm/mdadm.conf` (`/etc/mdadm.conf` on Arch and Fedora)
- Replace a disk: `mdadm /dev/md0 --fail /dev/sdb`, `--remove /dev/sdb`, `--add /dev/sdd`
- Levels: 0 (stripe, no safety), 1 (mirror), 5 (one disk of parity), 6 (two disks of parity), 10 (mirror plus stripe)

**Btrfs**

- `btrfs subvolume list /`, `btrfs subvolume create /path`, `btrfs subvolume snapshot / /snap`, `btrfs subvolume delete /snap`
- `btrfs filesystem usage /`, `btrfs scrub start /`, `btrfs balance start /`
- Fedora snapshots are managed with `snapper` (`snapper list`, `snapper create`).

**Encryption (LUKS)**

- `cryptsetup luksFormat /dev/sdX`, `cryptsetup open /dev/sdX name`, `cryptsetup close name`
- `cryptsetup luksAddKey /dev/sdX`, `cryptsetup luksDump /dev/sdX`
- Auto-unlock at boot via `/etc/crypttab`.

**Quotas:** `quota -u name`, `edquota -u name`, `repquota -a` (needs `usrquota` mount option).

## 10. Networking

### Inspect and configure

| Task | Command |
| --- | --- |
| IP addresses | `ip a`, `ip -br a` |
| Routes | `ip route`, `ip r`, `ip route get 8.8.8.8` |
| Add or delete address | `ip addr add 192.168.1.5/24 dev eth0`, `ip addr del ...` |
| Add default route | `ip route add default via 192.168.1.1` |
| Link up, down | `ip link set eth0 up`, `ip link set eth0 down` |
| Neighbours (ARP) | `ip neigh` |
| Listening ports | `ss -tulpn` |
| All connections | `ss -tan`, `ss -s` (summary) |
| DNS lookup | `dig domain`, `dig +short domain`, `dig @1.1.1.1 domain MX`, `nslookup domain`, `host domain` |
| DNS resolver status | `resolvectl status`, `resolvectl query domain` |
| Flush DNS cache | `resolvectl flush-caches` |
| Connectivity | `ping -c 4 host`, `traceroute host`, `tracepath host`, `mtr host` |
| HTTP and downloads | `curl -I url`, `curl -O url`, `curl -L url`, `curl -X POST -d 'a=b' url`, `wget url`, `wget -c url` (resume) |
| Test a TCP port | `nc -zv host 22`, `timeout 3 bash -c '</dev/tcp/host/22'` |
| Listen on a port | `nc -l 9000` |
| Port scan | `nmap -sV host`, `nmap -p- host`, `nmap -sn 192.168.1.0/24` (host discovery) |
| Packet capture | `tcpdump -i eth0 port 80`, `tcpdump -w out.pcap`, `tshark` |
| Hostname | `hostnamectl set-hostname name` |
| Hosts and DNS config | `/etc/hosts`, `/etc/resolv.conf`, `/etc/nsswitch.conf` |
| Bandwidth test | `iperf3 -s` (server), `iperf3 -c host` (client) |
| Public IP | `curl ifconfig.me` |
| Wake on LAN | `wakeonlan MAC`, `ethtool -s eth0 wol g` |
| NIC details | `ethtool eth0`, `ethtool -i eth0` |
| Wi-Fi scan | `nmcli dev wifi list`, `iwlist wlan0 scan`, `iw dev` |
| WHOIS | `whois domain` |
| Bridges, VLANs | `ip link add br0 type bridge`, `ip link add link eth0 name eth0.10 type vlan id 10` |
| Old tools (avoid) | `ifconfig`, `netstat`, `route` (package `net-tools`) |

### Network managers

|  | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| Default tool | `/etc/network/interfaces` or NetworkManager | your choice | NetworkManager |
| CLI | `nmcli` (if NM) | `nmcli`, `networkctl`, `iwctl` | `nmcli` |
| Show connections | `nmcli con show` | `nmcli con show`, `networkctl` | `nmcli con show` |
| Static IP | edit `interfaces` or `nmcli con mod` | `.network` file in `/etc/systemd/network/` or `nmcli` | `nmcli con mod eth0 ipv4.addresses 192.168.1.10/24 ipv4.gateway 192.168.1.1 ipv4.dns 1.1.1.1 ipv4.method manual` |
| Apply changes | `systemctl restart networking` or `nmcli con up` | `systemctl restart systemd-networkd` or `nmcli con up` | `nmcli con up eth0` |
| Wi-Fi connect | `nmcli dev wifi connect SSID password PASS` | `iwctl station wlan0 connect SSID` | `nmcli dev wifi connect SSID password PASS` |
| Text UI | `nmtui` | `nmtui` | `nmtui` |

### Firewalls

| Task | Debian (ufw) | Arch (ufw or nftables) | Fedora (firewalld) |
| --- | --- | --- | --- |
| Enable | `ufw enable` | `ufw enable` | `systemctl enable --now firewalld` |
| Status | `ufw status verbose` | `ufw status verbose` | `firewall-cmd --state` |
| Default policy | `ufw default deny incoming` | same | zones (default `public`) |
| Allow port | `ufw allow 22/tcp` | `ufw allow 22/tcp` | `firewall-cmd --permanent --add-port=22/tcp` |
| Allow service | `ufw allow ssh` | `ufw allow ssh` | `firewall-cmd --permanent --add-service=ssh` |
| Allow from one IP | `ufw allow from 10.0.0.5 to any port 22` | same | `firewall-cmd --permanent --add-rich-rule='rule family=ipv4 source address=10.0.0.5 port port=22 protocol=tcp accept'` |
| Apply changes | immediate | immediate | `firewall-cmd --reload` |
| List rules | `ufw status numbered` | same | `firewall-cmd --list-all` |
| Delete rule | `ufw delete N` | same | `--remove-port` or `--remove-service` |
| Rate limit SSH | `ufw limit ssh` | same | rich rule or `fail2ban` |
| Disable | `ufw disable` | same | `systemctl disable --now firewalld` |

**Raw firewall layer (all distros):** `nft list ruleset` (modern), `iptables -L -n -v` (legacy), `iptables -t nat -L -n -v`. **Brute-force protection:** `fail2ban` (`fail2ban-client status`, `fail2ban-client status sshd`, `fail2ban-client set sshd unbanip IP`). **Port forwarding / NAT:** `sysctl -w net.ipv4.ip_forward=1`, plus a masquerade rule in nftables or `firewall-cmd --add-masquerade`.

### VPN and tunnelling

- WireGuard: `wg show`, `wg-quick up wg0`, `wg-quick down wg0`, `systemctl enable --now wg-quick@wg0`, keys with `wg genkey \| tee private.key \| wg pubkey > public.key`
- OpenVPN: `openvpn --config file.ovpn`
- Tailscale: `tailscale up`, `tailscale status`
- Reverse tunnel without opening ports: `cloudflared tunnel`, or `ssh -R`

## 11. SSH and Remote Access

| Task | Command |
| --- | --- |
| Connect | `ssh user@host`, `ssh -p 2222 user@host` |
| Generate key | `ssh-keygen -t ed25519 -C "comment"` |
| Copy key to server | `ssh-copy-id user@host` |
| Run one command | `ssh user@host "cmd"` |
| Local port forward | `ssh -L 8080:localhost:80 user@host` |
| Remote port forward | `ssh -R 9000:localhost:3000 user@host` |
| SOCKS proxy | `ssh -D 1080 user@host` |
| Jump host | `ssh -J jump@host user@target` |
| Copy files | `scp file user@host:/path`, `scp -r dir user@host:/path` |
| SFTP | `sftp user@host` |
| Mount remote folder | `sshfs user@host:/path /mnt/point`, `fusermount -u /mnt/point` |
| Agent | `eval $(ssh-agent)`, `ssh-add`, `ssh-add -l` |
| Keep connection alive | `ServerAliveInterval 60` in `~/.ssh/config` |
| Remove a changed host key | `ssh-keygen -R host` |
| Show key fingerprint | `ssh-keygen -lf ~/.ssh/id_ed25519.pub` |
| Verbose debugging | `ssh -v user@host` (up to `-vvv`) |
| Client config | `~/.ssh/config` (Host aliases) |
| Server config | `/etc/ssh/sshd_config` and `/etc/ssh/sshd_config.d/`, then restart the service |
| Remote desktop | `xrdp` (RDP), `x11vnc`, `ssh -X user@host app` (X forwarding) |
| Resume a lost session | run `tmux` on the server and reattach with `tmux attach` |

**Client config example** (`~/.ssh/config`):

```
Host myserver
    HostName 192.168.1.10
    User icarus
    Port 22
    IdentityFile ~/.ssh/id_ed25519
```

Then connect with `ssh myserver`.

**Server hardening (`sshd_config`):** `PasswordAuthentication no`, `PermitRootLogin no`, `Port 2222` (optional), `AllowUsers name`, `MaxAuthTries 3`. Check syntax with `sshd -t` before restarting. Key permissions: `chmod 700 ~/.ssh`, `chmod 600 ~/.ssh/authorized_keys`, `chmod 600 ~/.ssh/id_ed25519`. Keep a second session open while testing so you do not lock yourself out.

### 11.1 SSH Brute-Force: Detect, Investigate, Block

**Where the logs live**

|  | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| Service name | `ssh` | `sshd` | `sshd` |
| Journal | `journalctl -u ssh` | `journalctl -u sshd` | `journalctl -u sshd` |
| Log file | `/var/log/auth.log` (only if `rsyslog` is installed; Debian 12 and newer are journal-only by default) | none, journal only | `/var/log/secure` |
| Failed login history | `lastb` | `lastb` | `lastb` |

In the commands below, swap the log source for your distro. Use `journalctl -u ssh -u sshd` if you are not sure, since a missing unit is ignored.

**Detect: who is attacking**

| Task | Command |
| --- | --- |
| Failed attempts, newest at the bottom | `journalctl -u ssh -u sshd \| grep "Failed password"` |
| Same from a log file | `grep "Failed password" /var/log/auth.log` (Debian), `grep "Failed password" /var/log/secure` (Fedora) |
| Count failed attempts today | `journalctl -u ssh -u sshd --since today \| grep -c "Failed password"` |
| Count in the last hour | `journalctl -u ssh -u sshd --since "1 hour ago" \| grep -c "Failed password"` |
| Top 10 attacking IPs | `journalctl -u ssh -u sshd \| grep "Failed password" \| awk '{print $(NF-3)}' \| sort \| uniq -c \| sort -rn \| head` |
| Top 10 usernames being tried | `journalctl -u ssh -u sshd \| grep -oP 'Failed password for (invalid user )?\K\S+' \| sort \| uniq -c \| sort -rn \| head` |
| Attempts on users that do not exist | `journalctl -u ssh -u sshd \| grep "Invalid user"` |
| Attempts on root | `journalctl -u ssh -u sshd \| grep "Failed password for root"` |
| Connections dropped before login | `journalctl -u ssh -u sshd \| grep -E "Connection closed by (authenticating\|invalid) user"` |
| Key-based failures | `journalctl -u ssh -u sshd \| grep -E "Permission denied \(publickey\)\|no matching"` |
| Failures per hour (attack timing) | `journalctl -u ssh -u sshd -o short-iso \| grep "Failed password" \| cut -c1-13 \| sort \| uniq -c` |
| Watch attacks live | `journalctl -fu ssh -u sshd \| grep --line-buffered -E "Failed\|Invalid"` |
| Failed logins from the btmp database | `lastb -i \| head -30` (IPs shown with `-i`) |
| Failed logins for one user | `lastb name` |
| Raw log search by IP | `journalctl -u ssh -u sshd -g "1.2.3.4"` |

If `lastb` says the file does not exist, create it once with `touch /var/log/btmp && chmod 600 /var/log/btmp`, though many setups log failures to the journal only.

**Investigate: did any attacker get in?**

This is the part that matters most. Failed logins are noise, a successful login from a bad IP is an incident.

| Task | Command |
| --- | --- |
| All successful logins | `journalctl -u ssh -u sshd \| grep "Accepted"` |
| Successful logins with IP and method | `journalctl -u ssh -u sshd \| grep "Accepted" \| awk '{print $1,$2,$3,$9,$11}'` |
| Login history with IPs | `last -i -a \| head -30` |
| Last login per user | `lastlog \| grep -v "Never"` |
| Who is on right now | `who`, `w`, `loginctl list-sessions` |
| Current SSH connections | `ss -tnp \| grep :22`, `ss -o state established '( sport = :22 )'` |
| IPs that failed many times then succeeded | list the top attackers, then `journalctl -u ssh -u sshd \| grep "Accepted" \| grep "1.2.3.4"` |
| Look up an IP | `whois 1.2.3.4 \| grep -iE "country\|orgname\|netname"`, `geoiplookup 1.2.3.4` (package `geoip-bin` or `geoipupdate`) |
| Check for extra root users | `awk -F: '$3==0 {print $1}' /etc/passwd` (should print only `root`) |
| Users with a login shell | `grep -vE "nologin\|false" /etc/passwd` |
| Accounts with empty passwords | `awk -F: '$2=="" {print $1}' /etc/shadow` |
| Review authorised keys | `cat ~/.ssh/authorized_keys`, `find /home /root -name authorized_keys -exec ls -l {} \;` |
| Recently modified files | `find /etc /home /root -mmin -120 -type f 2>/dev/null` |
| Suspicious cron jobs | `crontab -l`, `ls -l /etc/cron.d/ /var/spool/cron/` |
| Odd listening ports | `ss -tulpn` |
| Odd processes | `ps auxf`, `ps aux --sort=-%cpu \| head` |
| Sudo activity | `journalctl _COMM=sudo`, `grep sudo /var/log/auth.log` |

If you find a successful login you do not recognise: disconnect it (`pkill -KILL -u name` or `ss -K dst 1.2.3.4`), change passwords, remove unknown keys, and treat the machine as compromised until you have checked it. Rebuilding from a clean install is often the safest route.

**Block: stop it automatically with fail2ban**

| Task | Command |
| --- | --- |
| Install | `apt install fail2ban` (Debian), `pacman -S fail2ban` (Arch), `dnf install fail2ban` (Fedora) |
| Enable | `systemctl enable --now fail2ban` |
| Overall status | `fail2ban-client status` |
| SSH jail status (shows banned IPs) | `fail2ban-client status sshd` |
| Ban an IP by hand | `fail2ban-client set sshd banip 1.2.3.4` |
| Unban an IP | `fail2ban-client set sshd unbanip 1.2.3.4` |
| Reload after config change | `fail2ban-client reload` |
| Test a filter against the log | `fail2ban-regex systemd-journal sshd` |
| Fail2ban’s own log | `journalctl -u fail2ban`, `/var/log/fail2ban.log` |
| Check banned IPs in firewall | `nft list ruleset \| grep -A5 f2b`, `iptables -L -n \| grep -A5 f2b` |

**Config:** never edit `jail.conf`. Create `/etc/fail2ban/jail.local` (or a file in `/etc/fail2ban/jail.d/`):

```
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 4
ignoreip = 127.0.0.1/8 192.168.1.0/24

[sshd]
enabled = true
backend = systemd
port    = ssh
```

Set `backend = systemd` on journal-only systems (Arch, new Debian). Debian also needs `apt install python3-systemd` for that. Repeat offenders: add a `[recidive]` jail with `enabled = true` and `bantime = 1w`. Fedora uses firewalld, so set `banaction = firewallcmd-rich-rules` there if bans do not apply. Whitelist your own IP in `ignoreip` first so you do not lock yourself out.

**Block: by hand with the firewall**

| Task | Debian or Arch (ufw) | Fedora (firewalld) | Any distro (nftables) |
| --- | --- | --- | --- |
| Block one IP | `ufw deny from 1.2.3.4` | `firewall-cmd --permanent --add-rich-rule='rule family=ipv4 source address=1.2.3.4 reject'` then `firewall-cmd --reload` | `nft add rule inet filter input ip saddr 1.2.3.4 drop` |
| Block a range | `ufw deny from 1.2.3.0/24` | same with `1.2.3.0/24` | `ip saddr 1.2.3.0/24 drop` |
| Allow SSH from one IP only | `ufw allow from 10.0.0.5 to any port 22 proto tcp` | rich rule with `accept` | `ip saddr 10.0.0.5 tcp dport 22 accept` |
| Rate limit SSH | `ufw limit ssh` (6 attempts per 30 seconds) | use fail2ban | `tcp dport 22 ct state new limit rate 3/minute accept` |
| Remove a block | `ufw status numbered`, `ufw delete N` | `--remove-rich-rule` | `nft -a list ruleset`, `nft delete rule ... handle N` |

Put allow rules for your own IP before deny rules.

**Alternatives to fail2ban:** `sshguard` (lightweight, works with nftables and firewalld), `CrowdSec` (shares block lists between users), `denyhosts` (older, uses `hosts.deny`).

**Prevent: make brute force pointless**

| Setting in `/etc/ssh/sshd_config` | Effect |
| --- | --- |
| `PasswordAuthentication no` | passwords cannot be guessed at all, keys only |
| `PermitRootLogin no` | removes the most attacked account |
| `PermitEmptyPasswords no` | blocks blank passwords |
| `MaxAuthTries 3` | disconnects after 3 tries per connection |
| `LoginGraceTime 20` | drops connections that do not log in quickly |
| `MaxStartups 3:50:10` | throttles many unauthenticated connections at once |
| `AllowUsers name1 name2` | only these users may log in at all |
| `AllowGroups sshusers` | only members of this group may log in |
| `Port 2222` | cuts most automated scans (hiding, not security) |
| `ListenAddress 192.168.1.10` | listen on one interface only, such as a VPN or LAN address |
| `AuthenticationMethods publickey,keyboard-interactive` | require key plus a second factor |
| `ClientAliveInterval 300` and `ClientAliveCountMax 2` | kill idle sessions |

| Task | Command |
| --- | --- |
| Show the effective config | `sshd -T`, `sshd -T \| grep -Ei "passwordauth\|permitroot\|maxauth\|allowusers\|port"` |
| Test config before restart | `sshd -t` |
| Apply | `systemctl restart ssh` (Debian), `systemctl restart sshd` (Arch, Fedora) |
| Open the new port | `ufw allow 2222/tcp` (Debian, Arch), `firewall-cmd --permanent --add-port=2222/tcp` then `--reload` (Fedora) |
| Fedora SELinux for a custom port | `semanage port -a -t ssh_port_t -p tcp 2222` |
| Port knocking | `knockd` (`apt install knockd`) |
| Two-factor codes | `libpam-google-authenticator`, then `google-authenticator` |
| SSH only over a VPN | bind to the WireGuard or Tailscale address and close port 22 publicly |
| Short-lived certificates | `ssh-keygen -s ca_key -I id -n user -V +1d user_key.pub` |

The safe order: add your key, test the key login in a second terminal, then disable passwords, then run `sshd -t`, then restart. Keep the original session open until the new one works.

**One-line report you can save as a script** (`ssh-report.sh`):

```
#!/bin/bash
echo "== Failed logins today =="
journalctl -u ssh -u sshd --since today | grep -c "Failed password"
echo "== Top 10 attacker IPs =="
journalctl -u ssh -u sshd --since today | grep "Failed password" | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head
echo "== Successful logins today =="
journalctl -u ssh -u sshd --since today | grep "Accepted"
echo "== Currently banned (fail2ban) =="
fail2ban-client status sshd 2>/dev/null
```

Make it executable with `chmod +x ssh-report.sh`, run it with `sudo ./ssh-report.sh`, or schedule it with cron or a systemd timer and email the output.

## 12. Security and Access Control

|  | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| MAC system | AppArmor: `aa-status`, `aa-enforce`, `aa-complain` | none by default (AppArmor or SELinux installable) | SELinux |
| Check mode | n/a | n/a | `getenforce`, `sestatus` |
| Temporary permissive | `aa-complain /path/profile` | n/a | `setenforce 0` (do not leave it off) |
| Permanent mode | n/a | n/a | `/etc/selinux/config` (`SELINUX=enforcing`) |
| Fix file labels | n/a | n/a | `restorecon -Rv /path` |
| Set a label | n/a | n/a | `semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"` then `restorecon -Rv /srv/web` |
| Allow custom port | n/a | n/a | `semanage port -a -t http_port_t -p tcp 8080` |
| Toggle a boolean | n/a | n/a | `getsebool -a`, `setsebool -P httpd_can_network_connect on` |
| View file labels | n/a | n/a | `ls -Z`, `ps -eZ` |
| Read denials | `journalctl -k \| grep apparmor` | n/a | `ausearch -m avc -ts recent`, `sealert -a /var/log/audit/audit.log` |

**Hardening checklist**

- Keep the system updated: `unattended-upgrades` (Debian), `dnf-automatic` (Fedora), manual `pacman -Syu` (Arch).
- SSH keys only, no root login, firewall on, `fail2ban` running.
- Use normal users with sudo, never log in as root day to day.
- Remove unused services: `systemctl list-unit-files --state=enabled`.
- Check open ports regularly: `ss -tulpn`.
- Audit tools: `lynis audit system`, `rkhunter --check`, `chkrootkit`, `aide --check` (file integrity).
- TLS certificates: `certbot --nginx -d example.com`, `certbot renew --dry-run`.
- Password quality and lockout: `libpam-pwquality`, `faillock` (Fedora and Arch), `pam_tally2` is gone on modern systems.
- Two-factor SSH: `libpam-google-authenticator`.
- Kernel hardening: `sysctl` values in `/etc/sysctl.d/` (for example `net.ipv4.conf.all.rp_filter=1`, `kernel.dmesg_restrict=1`).
- Audit rules: `auditctl -l`, `auditctl -w /etc/passwd -p wa -k passwd_changes`.
- GPG: `gpg --full-generate-key`, `gpg --list-keys`, `gpg -c file` (encrypt), `gpg -d file.gpg`, `gpg --verify file.sig file`.
- Hashing and checksums: `sha256sum -c file.sha256`.
- Password manager on the CLI: `pass`, `gopass`.

## 13. Scheduling

**Cron**

- `crontab -e`, `crontab -l`, `crontab -r`, `crontab -u name -e`
- Format: `minute hour day-of-month month weekday command`. Example: `30 2 * * 1 /path/script.sh` runs Mondays at 02:30.
- Shortcuts: `@reboot`, `@daily`, `@hourly`, `@weekly`, `@monthly`
- Ranges and steps: `*/5 * * * *` every 5 minutes, `0 9-17 * * 1-5` hourly 09:00 to 17:00 on weekdays.
- System-wide: `/etc/crontab`, `/etc/cron.d/`, `/etc/cron.daily/`, `/etc/cron.hourly/`
- Log output: `command >> /var/log/job.log 2>&1`

**systemd timers:** a `.timer` unit paired with a `.service` unit of the same name. Example timer:

```
[Unit]
Description=Nightly backup

[Timer]
OnCalendar=*-*-* 02:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

Enable with `systemctl enable --now backup.timer`, list with `systemctl list-timers`, test the schedule with `systemd-analyze calendar "*-*-* 02:00:00"`.

**One-off jobs:** `at 14:30`, `at now + 2 hours`, `atq`, `atrm N`.

## 14. Archives, Backup and Sync

| Task | Command |
| --- | --- |
| Tar create, extract | `tar -czf a.tar.gz dir`, `tar -xzf a.tar.gz`, `tar -xzf a.tar.gz -C /dest` |
| Tar list contents | `tar -tzf a.tar.gz` |
| Tar one file out | `tar -xzf a.tar.gz path/in/archive` |
| Other compression | `.tar.xz` (`-J`), `.tar.zst` (`--zstd`), `.tar.bz2` (`-j`), plus `gzip`, `bzip2`, `xz`, `zstd` |
| Zip | `zip -r a.zip dir`, `unzip a.zip`, `unzip -l a.zip` |
| 7-Zip, RAR | `7z x file.7z`, `unrar x file.rar` |
| Rsync mirror | `rsync -avh --progress src/ dest/` |
| Rsync to remote | `rsync -avz -e ssh src/ user@host:/dest/` |
| Rsync exact mirror | add `--delete` (careful) |
| Rsync dry run | add `-n` |
| Rsync resume | `--partial --append-verify` |
| Exclude files | `--exclude='*.tmp'` |
| Snapshot-style backup | `borgbackup` (`borg init`, `borg create`, `borg list`), `restic` (`restic init`, `restic backup`, `restic snapshots`) |
| Cloud sync | `rclone config`, `rclone sync src remote:dest`, `rclone copy`, `rclone mount` |
| Database dumps | `mysqldump -u root -p db > db.sql`, `pg_dump db > db.sql`, restore with `mysql db < db.sql` or `psql db < db.sql` |
| Checksums | `sha256sum file`, `md5sum file` |
| Whole-disk image | `dd`, `partclone`, `clonezilla` |
| Config backup tip | keep `/etc`, `~/.ssh`, `~/.config` and package lists in git or a backup tool |
| Export package list | `dpkg --get-selections > pkgs.txt` (Debian), `pacman -Qqe > pkgs.txt` (Arch), `dnf repoquery --userinstalled > pkgs.txt` (Fedora) |

**3-2-1 rule:** 3 copies, 2 different media, 1 off-site. Test your restores.

## 15. System Information and Hardware

| Task | Command |
| --- | --- |
| OS and kernel | `cat /etc/os-release`, `uname -a`, `uname -r`, `hostnamectl` |
| CPU, RAM | `lscpu`, `free -h`, `cat /proc/cpuinfo` |
| PCI, USB devices | `lspci -k`, `lsusb` |
| All hardware | `lshw -short`, `inxi -Fxz`, `hwinfo --short`, `fastfetch` |
| BIOS and board info | `dmidecode -t bios`, `dmidecode -t memory` |
| Sensors, temperature | `sensors` (`lm_sensors`, run `sensors-detect` first) |
| Battery | `upower -i /org/freedesktop/UPower/devices/battery_BAT0`, `tlp-stat -b` |
| Power saving | `tlp`, `powertop`, `auto-cpufreq` |
| CPU frequency | `cpupower frequency-info`, `cpupower frequency-set -g performance` |
| Kernel modules | `lsmod`, `modprobe name`, `modinfo name`, `modprobe -r name` |
| Blacklist a module | file in `/etc/modprobe.d/` with `blacklist name` |
| Kernel params | `sysctl -a`, `sysctl -w key=val`, persist in `/etc/sysctl.d/99-custom.conf`, apply with `sysctl --system` |
| Time and timezone | `timedatectl`, `timedatectl set-timezone Africa/Johannesburg`, `timedatectl set-ntp true` |
| NTP status | `chronyc tracking`, `timedatectl timesync-status` |
| Locale, keyboard | `localectl`, `localectl set-keymap us` |
| Graphics | `lspci \| grep -i vga`, `glxinfo -B`, `nvidia-smi`, `vulkaninfo --summary` |
| Display session | `echo $XDG_SESSION_TYPE` (x11 or wayland), `xrandr`, `wlr-randr` |
| Audio | `wpctl status` (PipeWire), `pactl list sinks`, `alsamixer`, `pavucontrol` |
| Bluetooth | `bluetoothctl` (`scan on`, `pair MAC`, `connect MAC`) |
| Printers | `lpstat -p`, `lpadmin`, CUPS at `http://localhost:631` |
| Game controllers | `evtest`, `jstest /dev/input/js0` |
| Uptime and boot | `uptime -p`, `who -b` |
| Screenshots, recording | `grim`, `scrot`, `maim`, `ffmpeg -f x11grab` |

## 16. Boot, Kernel and Bootloader

| Task | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| Rebuild initramfs | `update-initramfs -u` | `mkinitcpio -P` | `dracut --force` |
| Regenerate GRUB config | `update-grub` | `grub-mkconfig -o /boot/grub/grub.cfg` | `grub2-mkconfig -o /boot/grub2/grub.cfg` |
| Install GRUB (UEFI) | `grub-install` | `grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=GRUB` | rarely needed, reinstall `grub2-efi-*` packages |
| GRUB defaults | `/etc/default/grub` | `/etc/default/grub` | `/etc/default/grub`, `grubby` for kernel args |
| Kernel params | edit GRUB defaults, then `update-grub` | edit GRUB defaults, then regenerate | `grubby --update-kernel=ALL --args="param"` |
| List kernels | `dpkg -l 'linux-image*'` | `pacman -Q \| grep linux` | `rpm -q kernel` |
| Install LTS kernel | `apt install linux-image-amd64` (default) | `pacman -S linux-lts linux-lts-headers` | `dnf install kernel` (old ones kept automatically) |
| Remove old kernel | `apt autoremove --purge` | `pacman -R linux-old` | `dnf remove kernel-core-VERSION` |
| Kernel headers | `apt install linux-headers-$(uname -r)` | `pacman -S linux-headers` | `dnf install kernel-devel` |
| DKMS modules | `dkms status` | `dkms status` | `dkms status` |
| Rescue mode | boot with `systemd.unit=rescue.target` | same, or `arch-chroot` from live USB | same, plus `rd.break` for root password reset |
| Reset root password | init=/bin/bash at GRUB, `mount -o remount,rw /`, `passwd` | same idea | `rd.break`, `mount -o remount,rw /sysroot`, `chroot /sysroot`, `passwd`, `touch /.autorelabel` |
| EFI entries | `efibootmgr -v` | `efibootmgr -v`, `bootctl status` | `efibootmgr -v` |
| systemd-boot | `bootctl install`, `bootctl update` | `bootctl install`, entries in `/boot/loader/entries/` | `bootctl status` |
| Check boot errors | `journalctl -b -p err`, `systemd-analyze blame` | same | same |

**Arch install and rescue extras**

- Live USB steps: `loadkeys`, `iwctl`, `timedatectl`, partition, `mkfs`, `mount /dev/sdX2 /mnt`, `pacstrap /mnt base linux linux-firmware`, `genfstab -U /mnt >> /mnt/etc/fstab`, `arch-chroot /mnt`.
- Inside chroot: set timezone with `ln -sf /usr/share/zoneinfo/Africa/Johannesburg /etc/localtime`, `hwclock --systohc`, edit `/etc/locale.gen` then `locale-gen`, write `/etc/hostname`, `passwd`, install a bootloader and `NetworkManager`, enable services.
- Or use the guided installer: `archinstall`.

**Debian and Fedora rescue:** boot the live or install USB, mount the root partition, `mount --bind /dev /mnt/dev` plus `/proc` and `/sys`, then `chroot /mnt`.

## 17. Common Server Roles

| Role | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| Web server (Apache) | `apt install apache2`, config `/etc/apache2/`, `a2ensite`, `a2enmod`, `a2dissite` | `pacman -S apache`, `/etc/httpd/` | `dnf install httpd`, `/etc/httpd/` |
| Web server (Nginx) | `apt install nginx`, `/etc/nginx/sites-available/` linked into `sites-enabled/` | `pacman -S nginx`, `/etc/nginx/` | `dnf install nginx`, `/etc/nginx/conf.d/` |
| Test web config | `nginx -t`, `apachectl configtest` | same | same |
| Web root | `/var/www/html` | `/srv/http` | `/var/www/html` |
| MariaDB or MySQL | `apt install mariadb-server` | `pacman -S mariadb`, then `mariadb-install-db --user=mysql --basedir=/usr --datadir=/var/lib/mysql` | `dnf install mariadb-server` |
| PostgreSQL | `apt install postgresql` | `pacman -S postgresql`, then `initdb -D /var/lib/postgres/data` as postgres user | `dnf install postgresql-server`, then `postgresql-setup --initdb` |
| Secure MariaDB | `mysql_secure_installation` | same | same |
| Redis | `apt install redis-server` | `pacman -S redis` | `dnf install redis` |
| PHP | `apt install php-fpm` | `pacman -S php-fpm` | `dnf install php-fpm` |
| Node.js | `apt install nodejs npm` | `pacman -S nodejs npm` | `dnf install nodejs npm` |
| Reverse proxy | Nginx `proxy_pass`, Caddy, HAProxy, Traefik | same | same |
| File sharing | `samba`, `nfs-kernel-server` | `samba`, `nfs-utils` | `samba`, `nfs-utils` |
| Share config files | `/etc/samba/smb.conf`, `/etc/exports` (then `exportfs -ra`) | same | same |
| Samba user | `smbpasswd -a name`, test with `testparm` | same | same |
| Mail | `postfix`, `dovecot` | same | same |
| DNS server | `bind9`, `unbound`, `dnsmasq` | `bind`, `unbound`, `dnsmasq` | `bind`, `unbound`, `dnsmasq` |
| DHCP | `isc-dhcp-server`, `dnsmasq` | `dhcp`, `dnsmasq` | `dhcp-server`, `dnsmasq` |
| Ad blocking DNS | Pi-hole, AdGuard Home | same | same |
| Media server | Jellyfin, Plex | Jellyfin (repo or AUR) | Jellyfin (third-party repo) |
| Torrent client | `qbittorrent-nox`, `transmission-daemon` | same | same |
| Game server (e.g. Minecraft) | `apt install openjdk-21-jre-headless`, run in `tmux` or a systemd unit | `pacman -S jre-openjdk-headless` | `dnf install java-21-openjdk-headless` |
| Git hosting | Gitea, Forgejo, GitLab | same | same |
| Monitoring | Prometheus, Grafana, Netdata, Zabbix, Uptime Kuma | same | same |
| Cloud storage | Nextcloud | same | same |
| VPN server | WireGuard, OpenVPN | same | same |
| TLS certificates | `certbot` | `certbot` | `certbot` |

**Containers**

|  | Command |
| --- | --- |
| Docker basics | `docker ps`, `docker ps -a`, `docker images`, `docker run -d -p 80:80 --name web image`, `docker stop web`, `docker rm web` |
| Docker logs, shell | `docker logs -f web`, `docker exec -it web bash` |
| Docker Compose | `docker compose up -d`, `docker compose down`, `docker compose logs -f`, `docker compose pull` |
| Volumes, networks | `docker volume ls`, `docker network ls`, `-v /host:/container` |
| Run Docker as normal user | `usermod -aG docker name` (this is root-equivalent, so be careful) |
| Podman (Fedora default, daemonless) | same syntax as Docker: `podman ps`, `podman run ...`, `podman generate systemd` or Quadlet files in `~/.config/containers/systemd/` |
| Rootless on Arch and Debian | `apt install podman` or `pacman -S podman` |
| Cleanup | `docker system prune`, `podman system prune`, `docker image prune -a` |
| Build | `docker build -t name .`, `docker buildx build` |
| Resource use | `docker stats` |

Fedora’s SELinux often needs `:Z` on bind mounts (`-v /data:/data:Z`).

**Virtualisation:** `kvm-ok` (check support), `virsh list --all`, `virsh start vm`, `virsh shutdown vm`, `virt-manager` (GUI), `qemu-img create -f qcow2 disk.qcow2 20G`, `virt-install`. LXC and LXD or Incus for system containers. Distrobox lets you run another distro inside a container on any host (`distrobox create`, `distrobox enter`).

## 18. Version Control and Dev Basics

**Git**

- Setup: `git config --global user.name "Name"`, `git config --global user.email "mail"`
- Start: `git init`, `git clone url`
- Daily: `git status`, `git add .`, `git commit -m "msg"`, `git push`, `git pull`
- History: `git log --oneline --graph`, `git diff`, `git show HASH`, `git blame file`
- Branches: `git branch`, `git checkout -b name` or `git switch -c name`, `git merge name`, `git rebase main`
- Undo: `git restore file`, `git reset --soft HEAD~1`, `git revert HASH`, `git stash`, `git stash pop`
- Remotes: `git remote -v`, `git remote add origin url`, `git fetch`
- Tags: `git tag v1.0`, `git push --tags`
- Ignore: list patterns in `.gitignore`

**Python**

- `python3 -m venv env`, `source env/bin/activate`, `pip install pkg`, `pip freeze > requirements.txt`, `pip install -r requirements.txt`, `deactivate`
- On Arch and Fedora (and newer Debian), system Python is managed by the system package manager, so always use a venv or `pipx install tool` for CLI tools.

**Other languages:** `node -v`, `npm install`, `npm run build`, `cargo build --release` (Rust, install with `rustup`), `go build`, `gcc file.c -o out`, `make`, `cmake -B build && cmake --build build`, `java -jar app.jar`.

**Environment managers:** `nvm` (Node), `pyenv` (Python), `rustup` (Rust), `asdf` (many).

## 19. Desktop and Daily-Use Tips

| Task | Command |
| --- | --- |
| Run a GUI app from terminal and keep terminal | `app &` |
| Clipboard from terminal | `wl-copy`, `wl-paste` (Wayland), `xclip -sel clip` (X11) |
| Screenshots | `grim -g "$(slurp)" out.png` (Wayland), `scrot -s` (X11) |
| Change default app | `xdg-mime default app.desktop type/subtype`, `xdg-settings` |
| Environment variables for all sessions | `/etc/environment`, `~/.profile`, `~/.config/environment.d/` |
| Autostart apps | `.desktop` files in `~/.config/autostart/` |
| Change shell | `chsh -s /bin/zsh` |
| Fonts | `fc-list`, `fc-cache -fv`, drop fonts in `~/.local/share/fonts/` |
| Media convert | `ffmpeg -i in.mp4 out.mkv`, `ffmpeg -i in.mp4 -vn out.mp3`, `yt-dlp url` |
| Image convert | `convert in.png out.jpg` (ImageMagick), `magick in.png out.jpg` |
| PDF tools | `pdftotext`, `qpdf`, `pdfunite a.pdf b.pdf out.pdf` |
| Disk cleanup helpers | `bleachbit`, `ncdu`, `journalctl --vacuum-size` |
| Run as another user in GUI | `pkexec cmd` |
| Dual boot | GRUB `os-prober` (enable `GRUB_DISABLE_OS_PROBER=false`), then regenerate |
| Check Wayland or X11 | `echo $XDG_SESSION_TYPE` |

## 20. Quick Troubleshooting Flow

1. **Service down:** `systemctl status svc`, then `journalctl -u svc -n 50`, then check config syntax (`nginx -t`, `sshd -t`, `apachectl configtest`).
2. **Cannot connect:** `ip a`, `ping 1.1.1.1`, `ping google.com` (DNS?), `ss -tulpn` (is it listening?), firewall rules, `curl -v url`.
3. **Disk full:** `df -h`, `df -i` (inodes), `du -h --max-depth=1 / \| sort -h`, `journalctl --vacuum-size=200M`, clean the package cache, `lsof +L1` (deleted but still open files).
4. **High load:** `top` or `htop`, `iostat -x 1`, `free -h`, check for swapping with `vmstat 1`.
5. **Permission denied:** `ls -l`, `id`, `namei -l /full/path`, then on Fedora check SELinux (`ausearch -m avc`), on Debian check AppArmor.
6. **Will not boot:** live USB, mount and chroot, check `fstab` (a wrong UUID is common), rebuild initramfs, reinstall GRUB.
7. **Update broke something (Arch):** check the Arch news page before `-Syu`, review `/var/log/pacman.log`, downgrade from `/var/cache/pacman/pkg`, or use a snapshot.
8. **Update broke something (Fedora):** `dnf history`, `dnf history undo N`, boot an older kernel from GRUB.
9. **Update broke something (Debian):** `dpkg --configure -a`, `apt --fix-broken install`, `apt install pkg=oldversion`.
10. **Slow boot:** `systemd-analyze blame`, `systemd-analyze critical-chain`.
11. **DNS problems:** `resolvectl status`, `dig @1.1.1.1 domain`, check `/etc/resolv.conf`.
12. **Time wrong:** `timedatectl`, `chronyc sources`.
13. **Locked out of SSH:** use the console or live USB, check `sshd -t`, firewall and `authorized_keys` permissions.
14. **Unknown command:** `type cmd`, `pacman -F cmd`, `dnf provides cmd`, `apt-file search cmd`.

## 21. Handy One-Liners

| Goal | Command |
| --- | --- |
| Top 10 biggest files | `find / -type f -printf '%s %p\n' 2>/dev/null \| sort -nr \| head -10` |
| Top 10 biggest folders | `du -h / 2>/dev/null \| sort -rh \| head -10` |
| Count files in a folder | `ls -1 \| wc -l` |
| Most used commands | `history \| awk '{print $2}' \| sort \| uniq -c \| sort -rn \| head` |
| Failed SSH logins | `journalctl -u ssh -u sshd \| grep "Failed password"` |
| Who is using a port | `ss -tulpn \| grep :80` |
| Kill whatever uses a port | `fuser -k 80/tcp` |
| Show memory hogs | `ps aux --sort=-%mem \| head` |
| Show CPU hogs | `ps aux --sort=-%cpu \| head` |
| Watch a log for errors | `tail -f /var/log/file \| grep --line-buffered -i error` |
| Replace text in many files | `grep -rl old . \| xargs sed -i 's/old/new/g'` |
| Make a random password | `openssl rand -base64 24`, `tr -dc A-Za-z0-9 </dev/urandom \| head -c 20; echo` |
| Quick web server | `python3 -m http.server 8000` |
| Serve current dir over SSH-free LAN | `python3 -m http.server --bind 0.0.0.0 8000` |
| Backup a file with date | `cp file file.$(date +%F)` |
| Run command every 2 seconds | `watch -n 2 cmd` |
| Empty a file without deleting | `: > file` or `truncate -s 0 file` |
| Show open ports from outside | `nmap -p- yourip` |
| Check a disk before trusting it | `smartctl -H /dev/sdX` |
| Create a user and add to sudo | `useradd -m -G sudo -s /bin/bash name && passwd name` |
| Find recently changed files | `find / -mmin -10 -type f 2>/dev/null` |
| Last 20 failed logins | `lastb \| head -20` |
| Pretty-print JSON | `python3 -m json.tool file.json` |

## 22. Suggested Print Layout

1. **Page 1:** Distro comparison table and package management
2. **Page 2:** systemd, logs, users and permissions
3. **Page 3:** Files, text processing, shell essentials
4. **Page 4:** Processes, disks, LVM, RAID, LUKS
5. **Page 5:** Networking, firewall comparison, SSH
6. **Page 6:** Security (SELinux and AppArmor), cron, backup, boot and bootloader
7. **Page 7:** Server roles, containers, troubleshooting, one-liners

Colour-code the three-column tables (green Debian, blue Arch, orange Fedora) so they are easy to scan. To print, use the doc’s PDF download and set paper to A4.

## 23. nftables in Full (all three distros)

| Task | Command |
| --- | --- |
| List everything | `nft list ruleset` |
| List with rule handles | `nft -a list ruleset` |
| List tables, chains | `nft list tables`, `nft list chains` |
| One table | `nft list table inet filter` |
| Create table | `nft add table inet filter` |
| Create input chain, default drop | `nft add chain inet filter input '{ type filter hook input priority 0; policy drop; }'` |
| Create forward and output chains | `nft add chain inet filter forward '{ type filter hook forward priority 0; policy drop; }'`, `nft add chain inet filter output '{ type filter hook output priority 0; policy accept; }'` |
| Allow established traffic | `nft add rule inet filter input ct state established,related accept` |
| Allow loopback | `nft add rule inet filter input iif lo accept` |
| Drop invalid packets | `nft add rule inet filter input ct state invalid drop` |
| Allow SSH | `nft add rule inet filter input tcp dport 22 accept` |
| Allow several ports | `nft add rule inet filter input tcp dport { 80, 443, 8080 } accept` |
| Allow a port range | `nft add rule inet filter input tcp dport 5000-5100 accept` |
| Allow UDP | `nft add rule inet filter input udp dport 51820 accept` |
| Allow ping | `nft add rule inet filter input icmp type echo-request accept`, `nft add rule inet filter input icmpv6 type echo-request accept` |
| Allow from one IP | `nft add rule inet filter input ip saddr 10.0.0.5 accept` |
| Allow from a subnet | `nft add rule inet filter input ip saddr 192.168.1.0/24 accept` |
| Allow on one interface | `nft add rule inet filter input iifname "eth0" tcp dport 22 accept` |
| Block an IP | `nft add rule inet filter input ip saddr 1.2.3.4 drop` |
| Reject with a reply | `nft add rule inet filter input tcp dport 23 reject` |
| Log then drop | `nft add rule inet filter input tcp dport 23 log prefix \"telnet: \" drop` |
| Rate limit new connections | `nft add rule inet filter input tcp dport 22 ct state new limit rate 3/minute accept` |
| Count packets | `nft add rule inet filter input tcp dport 80 counter accept` |
| Insert rule at top | `nft insert rule inet filter input ip saddr 1.2.3.4 drop` |
| Insert at a position | `nft add rule inet filter input position 5 tcp dport 25 accept` |
| Delete a rule | `nft delete rule inet filter input handle 7` |
| Flush one chain | `nft flush chain inet filter input` |
| Flush everything | `nft flush ruleset` (be careful over SSH) |
| Create a set | `nft add set inet filter blocklist '{ type ipv4_addr; flags timeout; }'` |
| Add to set with expiry | `nft add element inet filter blocklist '{ 1.2.3.4 timeout 1h }'` |
| Drop everything in the set | `nft add rule inet filter input ip saddr @blocklist drop` |
| Show a set | `nft list set inet filter blocklist` |
| Check syntax only | `nft -c -f /etc/nftables.conf` |
| Load a file | `nft -f /etc/nftables.conf` |
| Save current rules | `nft list ruleset > /etc/nftables.conf` |
| Enable at boot | `systemctl enable --now nftables` |
| Monitor rule hits live | `nft monitor trace` (after adding `meta nftrace set 1`) |

**NAT and port forwarding**

- Enable forwarding: `sysctl -w net.ipv4.ip_forward=1`, persist in `/etc/sysctl.d/99-forward.conf`.
- Masquerade: `nft add table ip nat`, `nft add chain ip nat postrouting '{ type nat hook postrouting priority 100; }'`, `nft add rule ip nat postrouting oifname "eth0" masquerade`.
- Forward a port: `nft add chain ip nat prerouting '{ type nat hook prerouting priority -100; }'`, `nft add rule ip nat prerouting tcp dport 8080 dnat to 192.168.1.20:80`.

**Where the saved config is read from at boot:** `/etc/nftables.conf` on Debian and Arch, `/etc/sysconfig/nftables.conf` on Fedora (but firewalld normally owns nftables on Fedora, so use one tool, not both).

**Minimal server ruleset** (`/etc/nftables.conf`):

```
#!/usr/sbin/nft -f
flush ruleset

table inet filter {
    chain input {
        type filter hook input priority 0; policy drop;
        ct state established,related accept
        ct state invalid drop
        iif lo accept
        icmp type echo-request limit rate 5/second accept
        icmpv6 type { echo-request, nd-neighbor-solicit, nd-router-advert, nd-neighbor-advert } accept
        tcp dport 22 ct state new limit rate 6/minute accept
        tcp dport { 80, 443 } accept
    }
    chain forward {
        type filter hook forward priority 0; policy drop;
    }
    chain output {
        type filter hook output priority 0; policy accept;
    }
}
```

Test with `nft -c -f /etc/nftables.conf`, load with `nft -f /etc/nftables.conf`. Keep a second SSH session open while testing.

## 24. iptables (legacy, still common)

| Task | Command |
| --- | --- |
| List with counters | `iptables -L -n -v --line-numbers` |
| List in rule form | `iptables -S` |
| NAT table | `iptables -t nat -L -n -v` |
| Default policy | `iptables -P INPUT DROP`, `iptables -P FORWARD DROP`, `iptables -P OUTPUT ACCEPT` |
| Allow established | `iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT` |
| Allow loopback | `iptables -A INPUT -i lo -j ACCEPT` |
| Allow SSH | `iptables -A INPUT -p tcp --dport 22 -j ACCEPT` |
| Allow ports list | `iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT` |
| Allow from IP | `iptables -A INPUT -s 10.0.0.5 -j ACCEPT` |
| Block IP | `iptables -I INPUT -s 1.2.3.4 -j DROP` |
| Rate limit SSH | `iptables -A INPUT -p tcp --dport 22 -m conntrack --ctstate NEW -m recent --set`, then `iptables -A INPUT -p tcp --dport 22 -m conntrack --ctstate NEW -m recent --update --seconds 60 --hitcount 4 -j DROP` |
| Log dropped | `iptables -A INPUT -j LOG --log-prefix "DROP: "` |
| Delete by number | `iptables -D INPUT 3` |
| Delete by rule | `iptables -D INPUT -s 1.2.3.4 -j DROP` |
| Flush all | `iptables -F` (set policies to ACCEPT first if remote) |
| Masquerade | `iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE` |
| Port forward | `iptables -t nat -A PREROUTING -p tcp --dport 8080 -j DNAT --to 192.168.1.20:80` |
| Save rules | `iptables-save > /etc/iptables/rules.v4` |
| Restore rules | `iptables-restore < /etc/iptables/rules.v4` |
| Persist across reboots | `apt install iptables-persistent` then `netfilter-persistent save` (Debian), `systemctl enable iptables` (Arch), `dnf install iptables-services` (Fedora) |
| IPv6 | same commands with `ip6tables` |
| Which backend am I on | `iptables -V` (shows `nf_tables` or `legacy`) |
| Connection tracking table | `conntrack -L`, `conntrack -C` (count) |

## 25. SELinux in Depth (Fedora)

| Task | Command |
| --- | --- |
| Status and mode | `sestatus`, `getenforce` |
| Switch mode until reboot | `setenforce 0` (permissive), `setenforce 1` (enforcing) |
| Permanent mode | `/etc/selinux/config`, set `SELINUX=enforcing`, `permissive` or `disabled` |
| See labels on files | `ls -Z`, `ls -dZ /path` |
| See labels on processes | `ps -eZ`, `ps -eZ \| grep httpd` |
| My own context | `id -Z` |
| Temporary label change | `chcon -t httpd_sys_content_t /path/file`, `chcon -R -t type /dir` |
| Reset to default labels | `restorecon -Rv /path` |
| Copy the labels of another file | `chcon --reference=goodfile newfile` |
| List stored label rules | `semanage fcontext -l`, `semanage fcontext -l \| grep /srv` |
| Add a permanent label rule | `semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"` then `restorecon -Rv /srv/web` |
| Delete a label rule | `semanage fcontext -d "/srv/web(/.*)?"` |
| List port labels | `semanage port -l`, `semanage port -l \| grep http` |
| Add a port | `semanage port -a -t http_port_t -p tcp 8080` |
| Modify an existing port rule | `semanage port -m -t ssh_port_t -p tcp 2222` |
| List booleans | `getsebool -a`, `semanage boolean -l` |
| Set a boolean permanently | `setsebool -P name on` |
| Search denials | `ausearch -m avc -ts recent`, `ausearch -m avc,user_avc -ts today` |
| Denial summary | `aureport -a` |
| Explain a denial | `ausearch -m avc -ts recent \| audit2why` |
| Friendly diagnosis | `sealert -a /var/log/audit/audit.log` (package `setroubleshoot-server`) |
| Build a custom module from denials | `ausearch -m avc -ts recent \| audit2allow -M mymodule` then `semodule -i mymodule.pp` |
| List and remove modules | `semodule -l`, `semodule -r mymodule` |
| Search policy | `sesearch --allow -s httpd_t -t user_home_t`, `seinfo -t \| grep http` (package `setools-console`) |
| Relabel the whole system on next boot | `touch /.autorelabel` then `reboot` |
| Relabel now | `fixfiles -F onboot` or `fixfiles relabel` |
| Map a Linux user to an SELinux user | `semanage login -l` |
| Disable enforcement for one service | `semanage permissive -a httpd_t`, undo with `semanage permissive -d httpd_t` |

**Common labels:** `httpd_sys_content_t` (read-only web files), `httpd_sys_rw_content_t` (web files the server writes), `ssh_port_t`, `user_home_t`, `var_log_t`, `container_file_t` (container volumes), `samba_share_t`, `public_content_t`.

**Common booleans:** `httpd_can_network_connect`, `httpd_can_network_connect_db`, `httpd_can_sendmail`, `httpd_enable_homedirs`, `samba_enable_home_dirs`, `samba_export_all_rw`, `nfs_export_all_rw`, `ftpd_full_access`, `virt_use_nfs`.

**Workflow when something is blocked:** (1) confirm SELinux is the cause with `setenforce 0` and retry, (2) turn it back on with `setenforce 1`, (3) read the denial with `ausearch -m avc -ts recent`, (4) fix the label, port or boolean first, (5) use `audit2allow` only as a last resort and read what it would allow.

## 26. AppArmor in Depth (Debian, installable on Arch)

| Task | Command |
| --- | --- |
| Install tools | `apt install apparmor apparmor-utils apparmor-profiles` (Debian), `pacman -S apparmor` (Arch) |
| Status and loaded profiles | `aa-status`, `apparmor_status` |
| Processes without a profile | `aa-unconfined` |
| Enforce a profile | `aa-enforce /etc/apparmor.d/profile` |
| Complain (log only) mode | `aa-complain /etc/apparmor.d/profile` |
| Disable a profile | `aa-disable /etc/apparmor.d/profile` |
| Reload one profile | `apparmor_parser -r /etc/apparmor.d/profile` |
| Unload one profile | `apparmor_parser -R /etc/apparmor.d/profile` |
| Reload all | `systemctl reload apparmor` |
| Generate a new profile | `aa-genprof /usr/bin/program` |
| Update a profile from logs | `aa-logprof` |
| Read denials | `journalctl -k \| grep -i apparmor`, `dmesg \| grep -i denied`, `ausearch -m AVC` |
| Profile directory | `/etc/apparmor.d/` (local tweaks in `/etc/apparmor.d/local/`) |
| Arch enable | add `lsm=landlock,lockdown,yama,integrity,apparmor,bpf apparmor=1 security=apparmor` to kernel params, then `systemctl enable --now apparmor` |

## 27. systemd Advanced

| Task | Command |
| --- | --- |
| Score a service's sandboxing | `systemd-analyze security svc` |
| Show one property | `systemctl show svc -p MainPID`, `systemctl show svc -p Restart` |
| Show every property | `systemctl show svc` |
| Run a command as a temporary unit | `systemd-run --unit=test --service-type=exec cmd` |
| Run once after a delay | `systemd-run --on-active=5m cmd` |
| Run on a schedule | `systemd-run --on-calendar="*-*-* 03:00" cmd` |
| Run with limits | `systemd-run --scope -p MemoryMax=1G -p CPUQuota=50% cmd` |
| Send a signal through systemd | `systemctl kill -s SIGHUP svc` |
| Clear failed state | `systemctl reset-failed`, `systemctl reset-failed svc` |
| Restart only if running | `systemctl try-restart svc` |
| Reload or restart | `systemctl reload-or-restart svc` |
| Pending jobs | `systemctl list-jobs` |
| Overall health | `systemctl is-system-running` |
| Show override files | `systemctl cat svc`, `systemd-delta` |
| Revert all overrides | `systemctl revert svc` |
| Template units | `systemctl start getty@tty2`, unit named `name@.service`, `%i` is the instance |
| Core dumps | `coredumpctl list`, `coredumpctl info PID`, `coredumpctl debug PID` |
| Create temporary files and dirs | `systemd-tmpfiles --create`, configs in `/etc/tmpfiles.d/` |
| Create system users | `systemd-sysusers`, configs in `/etc/sysusers.d/` |
| Containers and VMs | `machinectl list`, `systemd-nspawn -D /path` |
| D-Bus | `busctl list`, `busctl tree` |
| DNS control | `resolvectl status`, `resolvectl dns eth0 1.1.1.1 9.9.9.9`, `resolvectl query domain`, `resolvectl statistics` |
| Name-resolution config | `/etc/systemd/resolved.conf` (`DNS=`, `FallbackDNS=`, `DNSOverTLS=`) |
| Persistent journal | `mkdir -p /var/log/journal`, set `Storage=persistent` in `/etc/systemd/journald.conf`, then `systemctl restart systemd-journald` |
| Journal size cap | `SystemMaxUse=500M` in `journald.conf` |
| Verify journal | `journalctl --verify` |

**Useful `[Service]` directives**

| Directive | Meaning |
| --- | --- |
| `Type=simple`, `forking`, `oneshot`, `notify` | how systemd knows the service is started |
| `ExecStart=`, `ExecStartPre=`, `ExecStop=`, `ExecReload=` | commands to run |
| `Restart=on-failure` or `always`, `RestartSec=5` | auto-restart behaviour |
| `User=`, `Group=`, `WorkingDirectory=` | who and where |
| `Environment=KEY=value`, `EnvironmentFile=/etc/app.env` | variables |
| `StandardOutput=journal` or `append:/path` | where output goes |
| `TimeoutStartSec=`, `TimeoutStopSec=` | timeouts |
| `LimitNOFILE=65535` | open-file limit |
| `MemoryMax=`, `CPUQuota=`, `TasksMax=` | resource caps |
| `NoNewPrivileges=yes` | cannot gain privileges |
| `PrivateTmp=yes` | own `/tmp` |
| `ProtectSystem=strict`, `ProtectHome=yes` | read-only system, hidden home folders |
| `ReadWritePaths=/var/lib/app` | exceptions to the read-only rule |
| `PrivateDevices=yes`, `ProtectKernelTunables=yes` | hide devices and kernel settings |
| `CapabilityBoundingSet=` | drop Linux capabilities |
| `RestrictAddressFamilies=AF_INET AF_INET6` | limit socket types |
| `DynamicUser=yes` | temporary service user |
| `[Unit]` `After=`, `Requires=`, `Wants=`, `Conflicts=`, `OnFailure=` | ordering and dependencies |
| `[Install]` `WantedBy=multi-user.target` | what enabling hooks into |

**Drop-in override:** `systemctl edit svc` writes `/etc/systemd/system/svc.service.d/override.conf`. To replace `ExecStart`, clear it first with an empty `ExecStart=` line, then the new one.

**Static IP with systemd-networkd** (`/etc/systemd/network/20-wired.network`):

```
[Match]
Name=eth0

[Network]
Address=192.168.1.10/24
Gateway=192.168.1.1
DNS=1.1.1.1
DNS=9.9.9.9
```

Apply with `systemctl enable --now systemd-networkd systemd-resolved`, check with `networkctl status`, `networkctl list`.

## 28. Bash Scripting Reference

**Test operators (`[ ... ]` or `[[ ... ]]`)**

| Test | Meaning |
| --- | --- |
| `-e f`, `-f f`, `-d f`, `-L f` | exists, regular file, directory, symlink |
| `-r f`, `-w f`, `-x f`, `-s f` | readable, writable, executable, not empty |
| `-z s`, `-n s` | string empty, string not empty |
| `a = b`, `a != b` | string equal, not equal |
| `a -eq b`, `-ne`, `-lt`, `-le`, `-gt`, `-ge` | number comparisons |
| `f1 -nt f2`, `f1 -ot f2` | newer than, older than |
| `[[ $s == *.txt ]]` | glob match |
| `[[ $s =~ ^[0-9]+$ ]]` | regex match |
| `! cond`, `cond1 && cond2`, `cond1 \|\| cond2` | not, and, or |

**Syntax**

| Task | Syntax |
| --- | --- |
| If | `if [ -f "$f" ]; then echo yes; elif [ -d "$f" ]; then echo dir; else echo no; fi` |
| For list | `for i in a b c; do echo "$i"; done` |
| For range | `for i in {1..10}; do echo "$i"; done`, `for ((i=0;i<10;i++)); do echo "$i"; done` |
| For files | `for f in *.txt; do echo "$f"; done` |
| While read lines | `while IFS= read -r line; do echo "$line"; done < file` |
| While loop | `while [ $n -lt 5 ]; do n=$((n+1)); done` |
| Until | `until ping -c1 host; do sleep 2; done` |
| Case | `case "$1" in start) echo s;; stop) echo t;; *) echo "?";; esac` |
| Function | `greet() { echo "Hi $1"; }` then `greet Bob` |
| Return value | `return 0` in a function, `exit 1` in a script |
| Arrays | `arr=(a b c)`, `echo ${arr[1]}`, `echo ${arr[@]}`, `echo ${#arr[@]}`, `arr+=(d)` |
| Associative array | `declare -A m; m[key]=val; echo ${m[key]}; for k in "${!m[@]}"; do ...; done` |
| Arithmetic | `$((a+b))`, `$((a*b))`, `$((a%b))`, `((i++))` |
| Command substitution | `now=$(date +%F)` |
| Here-doc | `cat <<EOF` ... `EOF`, quote the marker (`<<'EOF'`) to stop expansion |
| Here-string | `grep x <<< "$var"` |
| Process substitution | `diff <(sort a) <(sort b)` |
| Read input | `read -p "Name: " name`, `read -s -p "Password: " pw` |
| Default values | `${var:-default}`, `${var:=default}`, `${var:?error message}` |
| Strip text | `${f%.txt}` (end), `${f%%.*}` (longest end), `${f#*/}` (start), `${f##*/}` (basename) |
| Replace text | `${s/old/new}`, `${s//old/new}` (all) |
| Length, substring | `${#s}`, `${s:2:5}` |
| Case change | `${s^^}` upper, `${s,,}` lower |
| Arguments | `$0` script, `$1`..`$9`, `$#` count, `$@` all (quote as `"$@"`), `$?` last exit, `$$` PID, `$!` last background PID |
| Parse options | `while getopts "a:bc" opt; do case $opt in a) val=$OPTARG;; b) flag=1;; esac; done` |
| Cleanup on exit | `trap 'rm -f "$tmp"' EXIT`, `trap 'echo stopped' INT TERM` |
| Temp files | `tmp=$(mktemp)`, `dir=$(mktemp -d)` |
| Date formats | `date +%F` (2026-12-19), `date +%T`, `date +%s` (epoch), `date -d "yesterday" +%F`, `date -d @1700000000` |
| Formatted output | `printf "%-10s %5d\n" "$name" "$n"` |
| Check a command exists | `command -v cmd >/dev/null \|\| echo missing` |
| Run as root only | `[ "$EUID" -eq 0 ] \|\| { echo "run as root"; exit 1; }` |
| Debug | `bash -x script.sh`, `set -x` / `set +x` inside script |
| Lint | `shellcheck script.sh` |
| Safe mode | `set -euo pipefail` (exit on error, unset variable, pipe failure) |

**Special exit codes:** 0 success, 1 general error, 2 misuse, 126 not executable, 127 command not found, 130 stopped with Ctrl+C, 137 killed (SIGKILL, often out-of-memory), 139 segmentation fault, 143 terminated (SIGTERM).

**Script template**

```
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "Usage: $0 <file>"; exit 1; }
[ $# -ge 1 ] || usage

file="$1"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

if [ ! -f "$file" ]; then
    echo "Not found: $file" >&2
    exit 1
fi

while IFS= read -r line; do
    echo "Processing: $line"
done < "$file"
```

## 29. sed, awk and Regex in Depth

**sed**

| Task | Command |
| --- | --- |
| Replace first on each line | `sed 's/old/new/' file` |
| Replace all | `sed 's/old/new/g' file` |
| Case-insensitive | `sed 's/old/new/gI' file` |
| Edit in place with backup | `sed -i.bak 's/old/new/g' file` |
| Use another delimiter | `sed 's#/usr/bin#/opt/bin#g' file` |
| Delete matching lines | `sed '/pattern/d' file` |
| Delete blank lines | `sed '/^$/d' file` |
| Delete comments | `sed '/^#/d' file` |
| Delete line range | `sed '2,5d' file` |
| Print only a range | `sed -n '10,20p' file` |
| Print matching lines | `sed -n '/pattern/p' file` |
| Insert before a line | `sed '3i\new text' file` |
| Append after a match | `sed '/pattern/a\new text' file` |
| Replace whole line | `sed '/pattern/c\new line' file` |
| Several edits | `sed -e 's/a/b/' -e 's/c/d/' file` |
| Extended regex | `sed -E 's/([0-9]+)-([0-9]+)/\2-\1/' file` |
| Trim whitespace | `sed 's/^[ \t]*//;s/[ \t]*$//' file` |
| Number the lines | `sed = file \| sed 'N;s/\n/ /'` |
| Change a config line | `sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config` |

**awk**

| Task | Command |
| --- | --- |
| Print columns | `awk '{print $1, $3}' file` |
| Last column | `awk '{print $NF}' file` |
| Set separator | `awk -F: '{print $1}' /etc/passwd`, `awk -F, '{print $2}' file.csv` |
| Match a pattern | `awk '/error/ {print $0}' file` |
| Condition on a field | `awk '$3 > 100 {print $1}' file` |
| Condition on a string | `awk '$1 == "root"' file` |
| Line numbers | `awk '{print NR": "$0}' file` |
| Line range | `awk 'NR>=5 && NR<=10' file` |
| Skip header | `awk 'NR>1' file` |
| Sum a column | `awk '{s+=$1} END {print s}' file` |
| Average | `awk '{s+=$1} END {print s/NR}' file` |
| Count by key | `awk '{c[$1]++} END {for (k in c) print k, c[k]}' file` |
| Max value | `awk 'BEGIN{m=0} $1>m{m=$1} END{print m}' file` |
| Pass a variable | `awk -v min=50 '$1 > min' file` |
| Formatted output | `awk '{printf "%-15s %s\n", $1, $2}' file` |
| Remove duplicate lines (keep order) | `awk '!seen[$0]++' file` |
| Join lines with commas | `awk '{printf "%s%s", sep, $0; sep=","} END {print ""}' file` |
| Change a field | `awk '{$2="X"; print}' file` |
| Run before and after | `awk 'BEGIN {print "start"} {print} END {print "done"}' file` |

**grep and regex**

| Pattern | Meaning |
| --- | --- |
| `.` | any character |
| `*`, `+`, `?` | zero or more, one or more, zero or one |
| `^`, `$` | start, end of line |
| `[abc]`, `[^abc]`, `[a-z]`, `[0-9]` | character classes |
| `[[:digit:]]`, `[[:alpha:]]`, `[[:space:]]` | named classes |
| `{3}`, `{2,5}` | repeat count |
| `(a\|b)` | alternation (use `-E`) |
| `\b` | word boundary (`-P` or GNU grep) |
| `\d`, `\w`, `\s` | digit, word, space (`-P` only) |
| `grep -oE '[0-9]{1,3}(\.[0-9]{1,3}){3}'` | extract IPv4 addresses |
| `grep -oE '[[:alnum:]._-]+@[[:alnum:].-]+'` | extract email addresses |
| `grep -oP '(?<=user=)\w+'` | text after a marker (lookbehind) |
| `grep -c`, `-n`, `-o`, `-q`, `-m 5` | count, line numbers, only match, quiet, stop after 5 |
| `grep -f patterns.txt file` | many patterns from a file |
| `grep -rIl --include="*.conf" text /etc` | search only some files, skip binaries |
| `zgrep text file.gz`, `zcat file.gz \| grep text` | search compressed files |
| `egrep`, `fgrep` | old names for `grep -E`, `grep -F` |

## 30. Advanced Networking Toolbox

**Sockets and connections**

| Task | Command |
| --- | --- |
| Listening TCP with process | `ss -ltnp` |
| Listening UDP | `ss -lunp` |
| Established only | `ss -tn state established` |
| Filter by port | `ss -tn '( dport = :443 or sport = :443 )'` |
| Connections to one host | `ss -tn dst 1.2.3.4` |
| Who uses port 22 | `ss -ltnp 'sport = :22'` |
| Connection count per state | `ss -tan \| awk 'NR>1 {c[$1]++} END {for (s in c) print s, c[s]}'` |
| Timers and memory | `ss -tmoi` |
| Everything with names off | `lsof -i -P -n` |
| Kill a connection | `ss -K dst 1.2.3.4` |
| Conntrack table | `conntrack -L`, `conntrack -C` |
| Raw counters | `cat /proc/net/dev`, `ip -s link show eth0`, `nstat` |
| Per-process bandwidth | `nethogs eth0` |
| Per-connection bandwidth | `iftop -i eth0` |
| Live throughput | `nload eth0`, `bmon` |
| Traffic history | `vnstat`, `vnstat -d`, `vnstat -m` |

**Routing, policy routing and namespaces**

| Task | Command |
| --- | --- |
| Show routes for all tables | `ip route show table all` |
| Which route is used | `ip route get 8.8.8.8` |
| Add a static route | `ip route add 10.10.0.0/16 via 192.168.1.254` |
| Delete a route | `ip route del 10.10.0.0/16` |
| Policy rule list | `ip rule list` |
| Source-based routing | `ip rule add from 10.0.0.0/24 table 100`, `ip route add default via 192.168.2.1 table 100` |
| IPv6 addresses and routes | `ip -6 a`, `ip -6 route` |
| Show primary IPs | `hostname -I` |
| Network namespace create | `ip netns add lab` |
| Run inside namespace | `ip netns exec lab ip a` |
| Virtual cable pair | `ip link add veth0 type veth peer name veth1`, `ip link set veth1 netns lab` |
| Delete namespace | `ip netns del lab` |
| Bridge | `ip link add br0 type bridge`, `ip link set eth0 master br0`, `bridge link` |
| VLAN | `ip link add link eth0 name eth0.10 type vlan id 10` |
| Change MTU | `ip link set eth0 mtu 1400` |
| Change MAC | `ip link set eth0 address aa:bb:cc:dd:ee:ff` |
| Promiscuous mode | `ip link set eth0 promisc on` |

**Traffic shaping and testing**

| Task | Command |
| --- | --- |
| Show queues | `tc qdisc show`, `tc -s qdisc show dev eth0` |
| Add delay and loss (testing) | `tc qdisc add dev eth0 root netem delay 100ms loss 1%` |
| Limit bandwidth | `tc qdisc add dev eth0 root tbf rate 5mbit burst 32kbit latency 400ms` |
| Remove shaping | `tc qdisc del dev eth0 root` |
| Throughput test | `iperf3 -s`, `iperf3 -c host -t 30`, `iperf3 -c host -R` (reverse), `iperf3 -c host -u -b 100M` (UDP) |
| Path quality report | `mtr -rwc 10 host` |
| MTU discovery | `ping -M do -s 1472 host`, `tracepath host` |

**NetworkManager in depth**

| Task | Command |
| --- | --- |
| Device status | `nmcli dev status`, `nmcli dev show eth0` |
| Saved connections | `nmcli con show`, `nmcli -p con show name` |
| New static connection | `nmcli con add type ethernet ifname eth0 con-name lan ip4 192.168.1.10/24 gw4 192.168.1.1` |
| Set DNS | `nmcli con mod lan ipv4.dns "1.1.1.1 9.9.9.9"` |
| Switch to DHCP | `nmcli con mod lan ipv4.method auto`, then clear `ipv4.addresses` |
| Bring up, down | `nmcli con up lan`, `nmcli con down lan` |
| Delete | `nmcli con delete lan` |
| Autoconnect | `nmcli con mod lan connection.autoconnect yes` |
| Wi-Fi list | `nmcli dev wifi list`, `nmcli dev wifi rescan` |
| Wi-Fi hotspot | `nmcli dev wifi hotspot ifname wlan0 ssid MyAP password "secret123"` |
| Turn radios on, off | `nmcli radio wifi off`, `nmcli radio all` |
| Bridge connection | `nmcli con add type bridge ifname br0`, `nmcli con add type bridge-slave ifname eth0 master br0` |
| Bond connection | `nmcli con add type bond ifname bond0 bond.options "mode=active-backup"` |
| VLAN connection | `nmcli con add type vlan ifname eth0.10 dev eth0 id 10` |
| Reload config files | `nmcli con reload` |
| Watch events | `nmcli monitor` |
| Wi-Fi without NetworkManager | `iwctl` (iwd), `wpa_supplicant -B -i wlan0 -c /etc/wpa_supplicant/wpa_supplicant.conf`, `wpa_cli` |
| Wi-Fi link quality | `iw dev wlan0 link`, `iw dev wlan0 station dump` |

**Packet capture**

| Task | Command |
| --- | --- |
| Capture on an interface | `tcpdump -i eth0 -nn` |
| One host | `tcpdump -i eth0 -nn host 1.2.3.4` |
| One subnet | `tcpdump -i eth0 -nn net 192.168.1.0/24` |
| Port, source, destination | `port 443`, `src 10.0.0.5`, `dst port 22` |
| Combine filters | `tcpdump -nn 'host 1.2.3.4 and (port 80 or port 443)'` |
| Exclude your own SSH | `tcpdump -nn not port 22` |
| Only SYN packets | `tcpdump -nn 'tcp[tcpflags] == tcp-syn'` |
| Only ICMP, DNS | `tcpdump -nn icmp`, `tcpdump -nn port 53` |
| Show packet contents | `tcpdump -nn -A port 80` (ASCII), `tcpdump -nn -X port 80` (hex and ASCII) |
| Limit packets | `tcpdump -c 100 -i eth0` |
| Save, read | `tcpdump -i eth0 -w out.pcap`, `tcpdump -nn -r out.pcap` |
| Rotate files | `tcpdump -i eth0 -w cap-%F-%H.pcap -G 3600` |
| Terminal Wireshark | `tshark -i eth0 -f "port 53"`, `tshark -r out.pcap -Y "http.request"` |

**nmap**

| Task | Command |
| --- | --- |
| Find live hosts | `nmap -sn 192.168.1.0/24` |
| Default scan | `nmap host` |
| All ports | `nmap -p- host` |
| Chosen ports | `nmap -p 22,80,443 host`, `nmap --top-ports 100 host` |
| Versions | `nmap -sV host` |
| OS guess | `nmap -O host` |
| Aggressive | `nmap -A host` |
| UDP | `nmap -sU --top-ports 50 host` |
| Skip ping (host blocks it) | `nmap -Pn host` |
| Faster | `nmap -T4 host` |
| Vulnerability scripts | `nmap --script vuln host` |
| SSH details | `nmap --script ssh2-enum-algos,ssh-auth-methods -p 22 host` |
| Save output | `nmap -oN scan.txt host`, `nmap -oX scan.xml host` |
| Scan your own box from outside | run `nmap -p- yourpublicip` from another network |

Only scan machines you own or have permission to test.

**curl and wget**

| Task | Command |
| --- | --- |
| Status code only | `curl -s -o /dev/null -w "%{http_code}\n" url` |
| Timing breakdown | `curl -s -o /dev/null -w "dns:%{time_namelookup} connect:%{time_connect} tls:%{time_appconnect} total:%{time_total}\n" url` |
| Headers only | `curl -I url` |
| Follow redirects | `curl -L url` |
| Verbose, shows TLS | `curl -v url` |
| Save with remote name | `curl -O url` |
| Save with chosen name | `curl -o file url` |
| Resume download | `curl -C - -O url`, `wget -c url` |
| Custom header | `curl -H "Authorization: Bearer TOKEN" url` |
| POST JSON | `curl -X POST -H "Content-Type: application/json" -d '{"a":1}' url` |
| POST form | `curl -d "a=1&b=2" url` |
| Upload a file | `curl -F "file=@x.txt" url`, `curl -T x.txt ftp://host/` |
| Basic auth | `curl -u user:pass url` |
| Ignore bad certificate | `curl -k url` (testing only) |
| Force an IP for a hostname | `curl --resolve example.com:443:1.2.3.4 https://example.com` |
| Use a proxy | `curl -x socks5h://127.0.0.1:1080 url` |
| Limit speed, retry | `curl --limit-rate 1M --retry 3 url` |
| Mirror a site | `wget -mkp url`, `wget -r -np -l 1 url` |
| Download list | `wget -i urls.txt` |

**TLS and certificates (openssl)**

| Task | Command |
| --- | --- |
| Inspect a live certificate | `echo \| openssl s_client -connect host:443 -servername host 2>/dev/null \| openssl x509 -noout -subject -issuer -dates` |
| Days until expiry | `echo \| openssl s_client -connect host:443 -servername host 2>/dev/null \| openssl x509 -noout -enddate` |
| Read a cert file | `openssl x509 -in cert.pem -text -noout` |
| Self-signed cert | `openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes` |
| Create a CSR | `openssl req -new -newkey rsa:2048 -nodes -keyout key.pem -out req.csr` |
| Check key matches cert | compare `openssl x509 -noout -modulus -in cert.pem \| md5sum` with `openssl rsa -noout -modulus -in key.pem \| md5sum` |
| Verify a chain | `openssl verify -CAfile ca.pem cert.pem` |
| Random values | `openssl rand -hex 16`, `openssl rand -base64 32` |
| Hash a file | `openssl dgst -sha256 file` |
| Encrypt, decrypt a file | `openssl enc -aes-256-cbc -pbkdf2 -in f -out f.enc`, add `-d` to decrypt |
| Certbot status | `certbot certificates`, `certbot renew --dry-run`, `systemctl list-timers \| grep certbot` |

**DNS queries (dig)**

| Task | Command |
| --- | --- |
| Short answer | `dig +short example.com` |
| Record types | `dig example.com MX`, `dig example.com TXT`, `dig example.com NS`, `dig example.com AAAA`, `dig example.com SOA` |
| Ask a specific server | `dig @1.1.1.1 example.com` |
| Reverse lookup | `dig -x 1.2.3.4` |
| Follow delegation | `dig +trace example.com` |
| Clean output | `dig +noall +answer example.com` |
| DNSSEC | `dig +dnssec example.com` |
| Who owns a domain | `whois example.com` |
| Simple lookups | `host example.com`, `nslookup example.com` |
| Local cache | `resolvectl query example.com`, `resolvectl flush-caches`, `resolvectl statistics` |
| Local DNS and DHCP server | `dnsmasq`, config `/etc/dnsmasq.conf`, test with `dnsmasq --test` |

**Other tools:** `socat TCP-LISTEN:8080,fork TCP:host:80` (port relay), `nc -zv host 20-100` (port range check), `nc -l 9000 > file` (receive a file), `arp-scan -l` (LAN devices), `ethtool eth0` (link speed), `ethtool -S eth0` (NIC counters), `wakeonlan MAC`, `ip neigh show`, `traceroute -T -p 443 host` (TCP traceroute), `lldpctl` (switch neighbours).

## 31. WireGuard VPN

| Task | Command |
| --- | --- |
| Install | `apt install wireguard` (Debian), `pacman -S wireguard-tools` (Arch), `dnf install wireguard-tools` (Fedora) |
| Make a key pair | `wg genkey \| tee private.key \| wg pubkey > public.key` |
| Preshared key (optional) | `wg genpsk` |
| Lock key permissions | `chmod 600 private.key` |
| Start, stop | `wg-quick up wg0`, `wg-quick down wg0` |
| Start at boot | `systemctl enable --now wg-quick@wg0` |
| Show status | `wg show`, `wg show wg0 latest-handshakes` |
| Add a peer live | `wg set wg0 peer PUBKEY allowed-ips 10.8.0.3/32` |
| Remove a peer | `wg set wg0 peer PUBKEY remove` |
| Save live config | `wg-quick save wg0` |
| Enable forwarding on the server | `sysctl -w net.ipv4.ip_forward=1` |
| Open the port | `ufw allow 51820/udp`, `firewall-cmd --permanent --add-port=51820/udp` |
| Test the tunnel | `ping 10.8.0.1`, `wg show` (check `latest handshake`) |

**Server** (`/etc/wireguard/wg0.conf`):

```
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = SERVER_PRIVATE_KEY
PostUp = iptables -A FORWARD -i %i -j ACCEPT; iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
PostDown = iptables -D FORWARD -i %i -j ACCEPT; iptables -t nat -D POSTROUTING -o eth0 -j MASQUERADE

[Peer]
PublicKey = CLIENT_PUBLIC_KEY
AllowedIPs = 10.8.0.2/32
```

**Client:**

```
[Interface]
Address = 10.8.0.2/24
PrivateKey = CLIENT_PRIVATE_KEY
DNS = 1.1.1.1

[Peer]
PublicKey = SERVER_PUBLIC_KEY
Endpoint = server.example.com:51820
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
```

Use `AllowedIPs = 10.8.0.0/24` instead of `0.0.0.0/0` for a split tunnel (only VPN traffic goes through). Replace `eth0` in the PostUp lines with your real interface name (`ip -br a`).

## 32. Database Administration

**MariaDB and MySQL**

| Task | Command |
| --- | --- |
| Log in | `sudo mariadb` or `mysql -u root -p` |
| Run one statement | `mysql -u root -p -e "SHOW DATABASES;"` |
| List databases, tables | `SHOW DATABASES;`, `USE db;`, `SHOW TABLES;`, `DESCRIBE table;` |
| Create database | `CREATE DATABASE app CHARACTER SET utf8mb4;` |
| Create user | `CREATE USER 'app'@'localhost' IDENTIFIED BY 'password';` |
| Grant rights | `GRANT ALL PRIVILEGES ON app.* TO 'app'@'localhost'; FLUSH PRIVILEGES;` |
| Show a user’s rights | `SHOW GRANTS FOR 'app'@'localhost';` |
| Remove user, database | `DROP USER 'app'@'localhost';`, `DROP DATABASE app;` |
| Change password | `ALTER USER 'app'@'localhost' IDENTIFIED BY 'newpass';` |
| Running queries | `SHOW FULL PROCESSLIST;`, `KILL id;` |
| Status, variables | `SHOW STATUS;`, `SHOW VARIABLES LIKE 'max_conn%';` |
| Table sizes | `SELECT table_name, ROUND(data_length/1024/1024,1) MB FROM information_schema.tables WHERE table_schema='app';` |
| Backup one database | `mysqldump -u root -p app > app.sql` |
| Backup everything | `mysqldump -u root -p --all-databases > all.sql` |
| Restore | `mysql -u root -p app < app.sql` |
| Check and repair | `mysqlcheck -u root -p --all-databases`, `mysqlcheck --repair` |
| Network access | `bind-address` in `/etc/mysql/mariadb.conf.d/50-server.cnf` (Debian), `/etc/my.cnf.d/` (Arch, Fedora), keep it on `127.0.0.1` unless needed |
| Secure a fresh install | `mysql_secure_installation` |
| Slow query log | `slow_query_log=1` and `long_query_time=2` in config |

**PostgreSQL**

| Task | Command |
| --- | --- |
| Log in as admin | `sudo -u postgres psql` |
| Inside psql | `\l` (databases), `\c db` (connect), `\dt` (tables), `\d table` (columns), `\du` (users), `\dn` (schemas), `\x` (expanded view), `\timing`, `\q` (quit) |
| Create user, database | `createuser --interactive`, `createdb app`, or SQL `CREATE ROLE app LOGIN PASSWORD 'pw'; CREATE DATABASE app OWNER app;` |
| Run a statement | `psql -U app -d app -c "SELECT now();"` |
| Run a file | `psql -U app -d app -f script.sql` |
| Backup one database | `pg_dump app > app.sql`, `pg_dump -Fc app > app.dump` (custom format) |
| Backup everything | `pg_dumpall > all.sql` |
| Restore | `psql app < app.sql`, `pg_restore -d app app.dump` |
| Active queries | `SELECT pid, state, query FROM pg_stat_activity;` |
| Stop a query | `SELECT pg_cancel_backend(pid);`, `SELECT pg_terminate_backend(pid);` |
| Database sizes | `SELECT pg_database.datname, pg_size_pretty(pg_database_size(pg_database.datname)) FROM pg_database;` |
| Access rules | `pg_hba.conf` (who may connect from where), then `systemctl reload postgresql` |
| Network | `listen_addresses` in `postgresql.conf` |
| Maintenance | `VACUUM ANALYZE;`, `REINDEX DATABASE app;` |
| Upgrade between majors | `pg_upgrade`, or dump and restore |

**SQLite and Redis**

- SQLite: `sqlite3 file.db`, then `.tables`, `.schema table`, `.headers on`, `.mode column`, `.dump`, `.read script.sql`, `.quit`. Backup: `sqlite3 file.db ".backup copy.db"`.
- Redis: `redis-cli ping`, `redis-cli info`, `redis-cli info memory`, `redis-cli dbsize`, `redis-cli --scan --pattern 'user:*'` (safer than `KEYS`), `redis-cli monitor`, `redis-cli config get maxmemory`, `redis-cli save`. Set `requirepass` and keep `bind 127.0.0.1`.

## 33. NFS and Samba

**NFS**

| Task | Command |
| --- | --- |
| Install server | `apt install nfs-kernel-server` (Debian), `pacman -S nfs-utils` (Arch), `dnf install nfs-utils` (Fedora) |
| Define shares | `/etc/exports`, for example `/srv/share 192.168.1.0/24(rw,sync,no_subtree_check)` |
| Apply exports | `exportfs -ra` |
| Show active exports | `exportfs -v` |
| Start | `systemctl enable --now nfs-server` (`nfs-kernel-server` on Debian) |
| List shares of a server | `showmount -e server` |
| Mount | `mount -t nfs server:/srv/share /mnt/share` |
| Mount at boot | `server:/srv/share /mnt/share nfs defaults,_netdev,nofail 0 0` in `/etc/fstab` |
| Mount on demand | `autofs`, or `x-systemd.automount` in fstab options |
| Stats | `nfsstat`, `nfsstat -m` |
| Useful export options | `ro`, `rw`, `sync`, `async`, `root_squash` (default, safer), `no_root_squash`, `all_squash` |
| Firewall | `ufw allow from 192.168.1.0/24 to any port nfs`, `firewall-cmd --permanent --add-service=nfs` then `--reload` |
| Fedora SELinux | `setsebool -P nfs_export_all_rw on` |

**Samba**

| Task | Command |
| --- | --- |
| Install | `apt install samba`, `pacman -S samba`, `dnf install samba` |
| Config file | `/etc/samba/smb.conf` |
| Check config | `testparm` |
| Add a Samba user (must exist as a Linux user) | `smbpasswd -a name` |
| Enable, disable, list users | `smbpasswd -e name`, `smbpasswd -d name`, `pdbedit -L` |
| Start | `systemctl enable --now smbd nmbd` (Debian), `smb nmb` (Arch, Fedora) |
| See connections | `smbstatus` |
| List shares of a server | `smbclient -L //server -U name` |
| Browse a share | `smbclient //server/share -U name` |
| Mount a share | `mount -t cifs //server/share /mnt/share -o username=name,uid=1000` |
| Credentials file for mounts | `credentials=/root/.smbcreds` (chmod 600) in options |
| Firewall | `ufw allow samba`, `firewall-cmd --permanent --add-service=samba` |
| Fedora SELinux | `setsebool -P samba_enable_home_dirs on`, label shares `samba_share_t` |

**Share definition example** (`smb.conf`):

```
[Public]
   path = /srv/share
   browseable = yes
   read only = no
   valid users = name
   create mask = 0664
   directory mask = 0775
```

Restart with `systemctl restart smbd` (or `smb`) after editing.

## 34. ZFS and Advanced Storage

**ZFS** (not in the default repos of any of the three: Debian needs `contrib` plus `zfsutils-linux`, Arch uses the OpenZFS packages or `archzfs`, Fedora uses the OpenZFS repository)

| Task | Command |
| --- | --- |
| Create a mirror pool | `zpool create tank mirror /dev/sdb /dev/sdc` |
| Create a RAIDZ pool | `zpool create tank raidz /dev/sdb /dev/sdc /dev/sdd` |
| Use stable disk IDs | `zpool create tank mirror /dev/disk/by-id/ata-X /dev/disk/by-id/ata-Y` |
| Pool status, list | `zpool status`, `zpool list`, `zpool iostat -v 2` |
| Scrub (verify data) | `zpool scrub tank` |
| Import, export | `zpool import`, `zpool import tank`, `zpool export tank` |
| Replace a disk | `zpool replace tank old new` |
| Create dataset | `zfs create tank/data` |
| List datasets | `zfs list`, `zfs list -t snapshot` |
| Set properties | `zfs set compression=lz4 tank/data`, `zfs set quota=100G tank/data`, `zfs set mountpoint=/srv/data tank/data` |
| Get properties | `zfs get all tank/data`, `zfs get compressratio tank/data` |
| Snapshot | `zfs snapshot tank/data@before-update` |
| Roll back | `zfs rollback tank/data@before-update` |
| Clone | `zfs clone tank/data@snap tank/copy` |
| Send to another pool or host | `zfs send tank/data@snap \| zfs receive backup/data`, `zfs send tank/data@snap \| ssh host zfs receive backup/data` |
| Incremental send | `zfs send -i @old tank/data@new \| ...` |
| Destroy | `zfs destroy tank/data@snap`, `zfs destroy tank/data` |
| Cache and log devices | `zpool add tank cache /dev/nvme0n1`, `zpool add tank log /dev/nvme1n1` |

**Other storage tools**

| Task | Command |
| --- | --- |
| Partition table backup | `sfdisk -d /dev/sdX > table.txt`, restore `sfdisk /dev/sdX < table.txt`, `sgdisk -b backup.gpt /dev/sdX` |
| Reread partitions | `partprobe /dev/sdX` |
| Device details | `udevadm info /dev/sdX`, `lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT,UUID,MODEL` |
| Stable device names | `ls -l /dev/disk/by-uuid/`, `/dev/disk/by-id/`, `/dev/disk/by-label/` |
| Disk model, serial | `smartctl -i /dev/sdX`, `hdparm -I /dev/sdX` |
| SMART tests | `smartctl -t short /dev/sdX`, `smartctl -t long /dev/sdX`, `smartctl -l selftest /dev/sdX`, `smartctl -A /dev/sdX` |
| Watch SMART in background | `smartd`, config `/etc/smartd.conf` |
| Bad block test (non-destructive) | `badblocks -nsv /dev/sdX` (slow, disk must be unmounted) |
| Force an ext4 check | `e2fsck -f /dev/sdX1` |
| XFS details | `xfs_info /mnt`, `xfs_repair -n /dev/sdX1` (dry run) |
| ext4 details | `dumpe2fs -h /dev/sdX1`, `tune2fs -l /dev/sdX1` |
| Mount options for SSDs | `noatime`, `discard` (or weekly `fstrim.timer`) |
| Mount options for safety | `ro`, `nosuid`, `nodev`, `noexec` |
| Remount read-write | `mount -o remount,rw /` |
| Bind mount | `mount --bind /src /dst` |
| Find what blocks an unmount | `fuser -vm /mnt`, `lsof +f -- /mnt` |
| Wipe a disk (destructive) | `wipefs -a /dev/sdX`, `blkdiscard /dev/sdX` (SSD), `shred -v -n1 /dev/sdX` |
| Resize a partition | `growpart /dev/sdX 1`, `parted /dev/sdX resizepart 1 100%`, then resize the filesystem |
| Disk benchmark | `fio --name=test --rw=randrw --size=1G --runtime=30 --time_based`, `dd if=/dev/zero of=test bs=1M count=1024 oflag=direct` |
| Disk activity by process | `iotop -oP`, `pidstat -d 1` |
| Mount ISO or image | `mount -o loop file.iso /mnt`, `losetup -fP file.img` |
| Remote block devices | `nbd-client`, `iscsiadm` (advanced) |

## 35. Package Building and Repository Extras

**Debian**

| Task | Command |
| --- | --- |
| Which version is available | `apt-cache policy pkg`, `apt list -a pkg`, `apt-cache madison pkg` |
| Install a specific version | `apt install pkg=1.2.3-1` |
| Reconfigure a package | `dpkg-reconfigure pkg` |
| Export, import selections | `dpkg --get-selections > list.txt`, `dpkg --set-selections < list.txt` then `apt-get dselect-upgrade` |
| List files in a .deb | `dpkg -c file.deb`, `dpkg -I file.deb` (info) |
| Extract a .deb | `dpkg-deb -x file.deb dir/` |
| Build a .deb | `dpkg-deb --build dir/` |
| Get source, build deps | `apt source pkg`, `apt build-dep pkg` |
| Search installed packages by name | `dpkg -l \| grep name` |
| Packages by size | `dpkg-query -Wf '${Installed-Size}\t${Package}\n' \| sort -n \| tail` |
| Services needing restart after updates | `needrestart`, `checkrestart` |
| Edit sources safely | `apt edit-sources` |
| Show what changed | `apt changelog pkg` |
| Backports | add `bookworm-backports` (or your release) to sources, then `apt install -t bookworm-backports pkg` |
| Find which package a command needs | `apt-file search bin/cmd` (run `apt-file update` first) |
| Cleanup | `apt autoclean`, `apt autoremove --purge`, `deborphan` |

**Arch**

| Task | Command |
| --- | --- |
| Foreign (AUR) packages | `pacman -Qm` |
| Orphans | `pacman -Qdt` |
| Search installed | `pacman -Qs term` |
| Changelog | `pacman -Qc pkg` |
| Check for upgrades without installing | `checkupdates` |
| Keep only 2 cached versions | `paccache -rk2` |
| Remove cache of uninstalled packages | `paccache -ruk0` |
| Keyring problems | `pacman -S archlinux-keyring`, `pacman-key --init`, `pacman-key --populate archlinux`, `pacman-key --refresh-keys` |
| Database lock error | check no pacman is running, then remove `/var/lib/pacman/db.lck` |
| Conflicting files error | `pacman -Qo /path/file` to see the owner |
| Mirror problems | `reflector --country ZA,DE --latest 20 --sort rate --save /etc/pacman.d/mirrorlist` |
| Parallel downloads | `ParallelDownloads = 5` in `/etc/pacman.conf` |
| Colour output | `Color` in `/etc/pacman.conf` |
| Build from PKGBUILD | `makepkg -si`, `makepkg -sric` (clean up after), `updpkgsums`, `namcap PKGBUILD` |
| Install from AUR by hand | `git clone https://aur.archlinux.org/name.git`, read the `PKGBUILD`, `makepkg -si` |
| AUR helpers | `yay -Syu`, `yay -Qua` (AUR updates), `yay -Ss term`, `paru -Syu`, `paru -c` (remove unneeded) |
| Merge config changes | `pacdiff` (package `pacman-contrib`) |
| Pacman hooks | files in `/etc/pacman.d/hooks/` |
| Find explicitly installed, not in base | `pacman -Qqet` |

**Fedora**

| Task | Command |
| --- | --- |
| Only security updates | `dnf upgrade --security`, `dnf updateinfo list security` |
| Does a reboot help | `dnf needs-restarting -r` |
| Services to restart | `dnf needs-restarting -s` |
| Enable, disable a repo | `dnf config-manager setopt reponame.enabled=1` (dnf5), `dnf config-manager --set-enabled reponame` (dnf4) |
| List repos | `dnf repolist --all` |
| COPR repos | `dnf copr enable user/project`, `dnf copr list` |
| Rebuild metadata | `dnf makecache` |
| Packages not in any repo | `dnf list --extras` |
| Swap one package for another | `dnf swap pkg1 pkg2` |
| Mark as user-installed | `dnf mark install pkg`, `dnf mark remove pkg` |
| Groups | `dnf group list`, `dnf group install "Development Tools"`, `dnf group remove name` |
| Transaction details | `dnf history list`, `dnf history info N` |
| Allow removal to resolve conflicts | `dnf upgrade --allowerasing` |
| Skip broken dependencies | `dnf upgrade --skip-broken` (dnf4) or `--skip-unavailable` (dnf5) |
| Versions available | `dnf list --showduplicates pkg` |
| Newest on a RPM | `rpm -q --last pkg`, `rpm -qa --last \| head` |
| RPM file info | `rpm -qpi file.rpm`, `rpm -qpl file.rpm` |
| Extract an RPM | `rpm2cpio file.rpm \| cpio -idmv` |
| Scripts of a package | `rpm -q --scripts pkg` |
| Verify all packages | `rpm -Va` |
| Build a RPM | `rpmbuild -ba ~/rpmbuild/SPECS/name.spec`, helpers `rpmdev-setuptree`, `rpmlint` |
| Atomic variants | Silverblue, Kinoite and CoreOS use `rpm-ostree install pkg`, `rpm-ostree upgrade`, `rpm-ostree rollback` |
| Kernel args | `grubby --info=ALL`, `grubby --default-kernel` |
| Third-party repos | RPM Fusion: install the `rpmfusion-free-release` and `rpmfusion-nonfree-release` packages |

## 36. Backup Tools in Depth

**BorgBackup**

| Task | Command |
| --- | --- |
| Create a repository | `borg init --encryption=repokey /path/repo`, remote: `borg init --encryption=repokey user@host:repo` |
| Back up | `borg create --stats --progress /path/repo::{hostname}-{now:%F} /home /etc` |
| Exclude | `--exclude '*.cache' --exclude '/home/*/Downloads'` |
| List archives | `borg list /path/repo` |
| List files in an archive | `borg list /path/repo::name` |
| Restore | `cd /restore/here && borg extract /path/repo::name path/inside` |
| Mount an archive | `borg mount /path/repo::name /mnt/borg`, `borg umount /mnt/borg` |
| Compare | `borg diff /path/repo::old new` |
| Prune old archives | `borg prune --keep-daily 7 --keep-weekly 4 --keep-monthly 6 /path/repo` |
| Free the space | `borg compact /path/repo` |
| Check integrity | `borg check /path/repo` |
| Export the key | `borg key export /path/repo keyfile` (store it safely) |
| Repo info | `borg info /path/repo` |

**restic**

| Task | Command |
| --- | --- |
| Create a repository | `restic init -r /path/repo`, `restic init -r sftp:user@host:/repo` |
| Back up | `restic -r /path/repo backup /home /etc` |
| List snapshots | `restic -r /path/repo snapshots` |
| Restore | `restic -r /path/repo restore latest --target /restore` |
| Restore one path | `restic -r /path/repo restore latest --target /restore --include /home/name/file` |
| Mount | `restic -r /path/repo mount /mnt/restic` |
| Forget and prune | `restic -r /path/repo forget --keep-daily 7 --keep-weekly 4 --prune` |
| Check | `restic -r /path/repo check` |
| Environment variables | `RESTIC_REPOSITORY`, `RESTIC_PASSWORD_FILE` |
| Cloud backends | `-r s3:...`, `-r b2:...`, `-r rclone:remote:path` |

**rsync-based and snapshot tools**

| Task | Command |
| --- | --- |
| Hard-link snapshots by hand | `rsync -a --link-dest=/backup/prev /data/ /backup/new/` |
| Dated snapshot script idea | `rsync -a --link-dest=/backup/latest /data/ /backup/$(date +%F)/ && ln -sfn /backup/$(date +%F) /backup/latest` |
| rsnapshot | `rsnapshot configtest`, `rsnapshot daily`, config `/etc/rsnapshot.conf` (tabs, not spaces) |
| Timeshift | `timeshift --create --comments "before update"`, `timeshift --list`, `timeshift --restore` |
| Snapper (Btrfs) | `snapper -c root create-config /`, `snapper list`, `snapper create -d "note"`, `snapper undochange 5..6`, `snapper delete 5` |
| LVM snapshot backup | `lvcreate -s -L 5G -n snap /dev/vg0/data`, mount it read-only, copy, then `lvremove /dev/vg0/snap` |
| Btrfs send | `btrfs send /snap \| btrfs receive /backup` |
| rclone | `rclone listremotes`, `rclone ls remote:path`, `rclone copy /src remote:dest -P`, `rclone sync /src remote:dest --dry-run`, `rclone check /src remote:dest`, `rclone mount remote: /mnt/cloud`, `rclone about remote:` |
| Fast file copy over network | `tar cf - dir \| ssh host 'tar xf - -C /dest'` |
| Compare two trees | `diff -rq src dest`, `rsync -avnc src/ dest/` (checksum dry run) |
| Image a disk over SSH | `dd if=/dev/sdX bs=4M \| gzip \| ssh host 'cat > disk.img.gz'` |
| Automate | cron or a systemd timer, plus a log file and a failure email |

**Backup checklist:** back up `/etc`, `/home`, databases (dump them first), `/var/lib` for service data, and a list of installed packages. Encrypt off-site copies. Restore a file every month to prove it works.

## 37. Editors, tmux and Terminal Keys

**vim**

| Task | Keys |
| --- | --- |
| Modes | `i` insert, `a` append, `o` new line below, `O` above, `Esc` normal, `v` visual, `V` line visual, `Ctrl+v` block visual |
| Save, quit | `:w`, `:q`, `:wq`, `:q!`, `:x`, `ZZ` |
| Move | `h j k l`, `w` word, `b` back word, `0` line start, `$` line end, `gg` top, `G` bottom, `:42` line 42, `%` matching bracket |
| Edit | `x` delete char, `dd` delete line, `dw` delete word, `D` delete to end, `cc` change line, `cw` change word, `r` replace char, `J` join lines |
| Copy, paste | `yy` yank line, `yw` yank word, `p` paste after, `P` before |
| Undo, redo | `u`, `Ctrl+r` |
| Repeat | `.` repeats last change, `5dd` deletes 5 lines |
| Search | `/text`, `?text`, `n` next, `N` previous, `*` word under cursor |
| Replace | `:%s/old/new/g`, `:%s/old/new/gc` (confirm each), `:5,10s/old/new/g` |
| Indent | `>>`, `<<`, in visual mode `>` or `<` |
| Windows, tabs | `:split`, `:vsplit`, `Ctrl+w w` switch, `:tabnew`, `gt` next tab |
| Files | `:e file`, `:r file` (insert file), `:w newname` |
| Macros | `qa` record into a, `q` stop, `@a` play, `10@a` repeat |
| Settings | `:set number`, `:set relativenumber`, `:set paste`, `:set tabstop=4 shiftwidth=4 expandtab`, `:set hlsearch` |
| Run shell command | `:!ls`, `:r !date`, `:%!sort` (filter buffer) |
| Save a root file you opened without sudo | `:w !sudo tee %` |
| Config | `~/.vimrc` |

**nano**

`Ctrl+O` save, `Ctrl+X` exit, `Ctrl+W` search, `Ctrl+\` replace, `Ctrl+K` cut line, `Ctrl+U` paste, `Ctrl+G` help, `Alt+U` undo, `Ctrl+_` go to line, `Ctrl+C` show position. Config `~/.nanorc`.

**tmux**

| Task | Command |
| --- | --- |
| New session | `tmux new -s name` |
| List, attach, kill | `tmux ls`, `tmux attach -t name`, `tmux kill-session -t name` |
| Detach | `Ctrl+b d` |
| New window, next, previous | `Ctrl+b c`, `Ctrl+b n`, `Ctrl+b p` |
| Switch window by number | `Ctrl+b 0` to `9` |
| Rename window | `Ctrl+b ,` |
| Split panes | `Ctrl+b %` (left-right), `Ctrl+b "` (top-bottom) |
| Move between panes | `Ctrl+b` then arrow keys |
| Zoom a pane | `Ctrl+b z` |
| Close pane | `Ctrl+b x` or `exit` |
| Scroll, copy mode | `Ctrl+b [`, move, `q` to leave |
| List sessions picker | `Ctrl+b s` |
| Rename session | `Ctrl+b $` |
| Send command to a session | `tmux send-keys -t name "cmd" Enter` |
| Reload config | `tmux source-file ~/.tmux.conf` |
| Config examples in `~/.tmux.conf` | `set -g mouse on`, `set -g history-limit 50000`, `set -g base-index 1` |
| Run a server command detached | `tmux new -d -s mc 'java -jar server.jar nogui'` |

**screen (older):** `screen -S name`, `Ctrl+a d` detach, `screen -ls`, `screen -r name`.

**less and man**

`space` next page, `b` previous page, `/text` search, `n` next match, `N` previous, `g` top, `G` bottom, `F` follow like `tail -f` (`Ctrl+c` to stop), `&text` show only matching lines, `q` quit. Man pages: `man 5 passwd` (section 5 is file formats), `man -k word` search, `man -f cmd` short description. Sections: 1 commands, 5 file formats, 8 admin commands.

**Shell keys:** `Ctrl+a` line start, `Ctrl+e` line end, `Ctrl+u` delete to start, `Ctrl+k` delete to end, `Ctrl+w` delete word, `Alt+b`, `Alt+f` word jumps, `Ctrl+r` history search, `Ctrl+l` clear, `Ctrl+c` stop, `Ctrl+z` suspend, `Ctrl+d` end of input, `Alt+.` last argument of previous command.

## 38. Git in Depth

| Task | Command |
| --- | --- |
| Short status | `git status -sb` |
| Stage part of a file | `git add -p` |
| Amend last commit | `git commit --amend` (message), `git commit --amend --no-edit` |
| Undo last commit, keep changes | `git reset --soft HEAD~1` |
| Undo last commit, unstage | `git reset HEAD~1` |
| Throw away local changes | `git restore file`, `git checkout -- file` (old), `git reset --hard` (everything, careful) |
| Unstage | `git restore --staged file` |
| Remove untracked files | `git clean -n` (preview), `git clean -fd` |
| Pretty log | `git log --oneline --graph --decorate --all` |
| Log of one file | `git log -p file`, `git log --follow file` |
| Search history for text | `git log -S"text"`, `git log --grep="word"` |
| Who changed a line | `git blame file`, `git blame -L 10,20 file` |
| Show a commit | `git show HASH`, `git show HASH:path/file` |
| Compare | `git diff`, `git diff --staged`, `git diff main..feature`, `git diff --stat` |
| Branch list with last commit | `git branch -vv`, `git branch -a` |
| Rename, delete branch | `git branch -m new`, `git branch -d name`, `git branch -D name` (force) |
| Delete remote branch | `git push origin --delete name` |
| Merge | `git merge name`, `git merge --no-ff name`, `git merge --abort` |
| Rebase | `git rebase main`, `git rebase -i HEAD~5` (squash, reorder), `git rebase --abort`, `git rebase --continue` |
| Pick one commit | `git cherry-pick HASH` |
| Find the commit that broke something | `git bisect start`, `git bisect bad`, `git bisect good HASH`, then `git bisect good` or `bad`, finish with `git bisect reset` |
| Recover lost commits | `git reflog`, then `git checkout HASH` or `git branch rescue HASH` |
| Stash | `git stash push -m "note"`, `git stash list`, `git stash pop`, `git stash apply`, `git stash drop` |
| Tags | `git tag -a v1.0 -m "msg"`, `git push origin v1.0`, `git tag -d v1.0` |
| Remotes | `git remote -v`, `git remote set-url origin url`, `git fetch --all --prune` |
| Push new branch | `git push -u origin name` |
| Force push safely | `git push --force-with-lease` |
| Submodules | `git submodule add url path`, `git submodule update --init --recursive` |
| Extra working folder | `git worktree add ../fix fix-branch` |
| Shallow clone | `git clone --depth 1 url` |
| Count commits per author | `git shortlog -sn` |
| Aliases | `git config --global alias.st "status -sb"`, `git config --global alias.lg "log --oneline --graph --all"` |
| Credentials | `git config --global credential.helper store` (plain text) or `cache` |
| SSH key for GitHub or Forgejo | `ssh-keygen -t ed25519`, add the `.pub` file in the site settings, test with `ssh -T git@github.com` |
| Ignore already-tracked file | `git rm --cached file`, then add to `.gitignore` |
| Archive a snapshot | `git archive --format=tar.gz -o out.tar.gz HEAD` |
| Config check | `git config --list --show-origin` |

## 39. Ansible and Automation Basics

| Task | Command |
| --- | --- |
| Install | `apt install ansible`, `pacman -S ansible`, `dnf install ansible` |
| Inventory file | `/etc/ansible/hosts` or your own, for example `[web]` then `server1 ansible_host=192.168.1.10 ansible_user=name` |
| Test connection to all | `ansible all -i inventory -m ping` |
| Ad hoc command | `ansible web -i inventory -a "uptime"` |
| Run with sudo | `ansible web -i inventory -b -a "systemctl status ssh"` |
| Install a package everywhere | `ansible web -b -m apt -a "name=htop state=present"` (use `pacman` or `dnf` modules for the others) |
| Copy a file | `ansible web -m copy -a "src=a.txt dest=/tmp/a.txt"` |
| Gather facts | `ansible web -m setup \| less` |
| Run a playbook | `ansible-playbook -i inventory site.yml` |
| Dry run | `ansible-playbook -i inventory site.yml --check --diff` |
| Limit to a host | `ansible-playbook site.yml --limit server1` |
| Verbose | `-v`, `-vvv` |
| Ask for sudo password | `-K` |
| Syntax check | `ansible-playbook site.yml --syntax-check` |
| Encrypt secrets | `ansible-vault create secrets.yml`, `ansible-vault edit secrets.yml`, run with `--ask-vault-pass` |
| Role skeleton | `ansible-galaxy init rolename` |
| Install collections | `ansible-galaxy collection install community.general` |

**Playbook example** (`site.yml`):

```
- hosts: web
  become: true
  tasks:
    - name: Install htop
      ansible.builtin.package:
        name: htop
        state: present
    - name: Disable SSH password login
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: '^#?PasswordAuthentication'
        line: 'PasswordAuthentication no'
      notify: Restart ssh
  handlers:
    - name: Restart ssh
      ansible.builtin.service:
        name: "{{ 'ssh' if ansible_os_family == 'Debian' else 'sshd' }}"
        state: restarted
```

The `package` module works on Debian, Arch and Fedora, which is the easiest way to write one playbook for all three. Other tools in this space: `cloud-init` (first boot setup), `terraform` (cloud resources), `make` (task runner), `just`.

## 40. Important Config File Locations

| Purpose | Debian | Arch | Fedora |
| --- | --- | --- | --- |
| OS release info | `/etc/os-release` | `/etc/os-release` | `/etc/os-release` |
| Hostname | `/etc/hostname` | `/etc/hostname` | `/etc/hostname` |
| Static host names | `/etc/hosts` | `/etc/hosts` | `/etc/hosts` |
| DNS resolver | `/etc/resolv.conf` (often managed) | `/etc/resolv.conf` (often managed) | `/etc/resolv.conf` (managed by resolved) |
| Network config | `/etc/network/interfaces`, `/etc/NetworkManager/` | `/etc/systemd/network/`, `/etc/NetworkManager/` | `/etc/NetworkManager/system-connections/` |
| Filesystems | `/etc/fstab` | `/etc/fstab` | `/etc/fstab` |
| Encrypted volumes | `/etc/crypttab` | `/etc/crypttab` | `/etc/crypttab` |
| Users, passwords, groups | `/etc/passwd`, `/etc/shadow`, `/etc/group` | same | same |
| Sudo | `/etc/sudoers`, `/etc/sudoers.d/` | same | same |
| SSH server, client | `/etc/ssh/sshd_config`, `/etc/ssh/ssh_config` | same | same |
| Package sources | `/etc/apt/sources.list`, `sources.list.d/` | `/etc/pacman.conf`, `/etc/pacman.d/` | `/etc/dnf/dnf.conf`, `/etc/yum.repos.d/` |
| Bootloader | `/etc/default/grub`, `/boot/grub/` | `/etc/default/grub`, `/boot/loader/` | `/etc/default/grub`, `/boot/grub2/`, `/boot/loader/entries/` |
| Initramfs config | `/etc/initramfs-tools/` | `/etc/mkinitcpio.conf` | `/etc/dracut.conf.d/` |
| Kernel parameters | `/etc/sysctl.conf`, `/etc/sysctl.d/` | `/etc/sysctl.d/` | `/etc/sysctl.d/` |
| Kernel modules at boot | `/etc/modules`, `/etc/modules-load.d/` | `/etc/modules-load.d/` | `/etc/modules-load.d/` |
| Module options, blacklist | `/etc/modprobe.d/` | `/etc/modprobe.d/` | `/etc/modprobe.d/` |
| Time zone | `/etc/localtime` (link), `/etc/timezone` | `/etc/localtime` | `/etc/localtime` |
| Locale | `/etc/default/locale`, `/etc/locale.gen` | `/etc/locale.conf`, `/etc/locale.gen` | `/etc/locale.conf` |
| Keyboard | `/etc/default/keyboard` | `/etc/vconsole.conf` | `/etc/vconsole.conf` |
| systemd units (yours) | `/etc/systemd/system/` | same | same |
| Journal config | `/etc/systemd/journald.conf` | same | same |
| Cron | `/etc/crontab`, `/etc/cron.d/`, `/var/spool/cron/crontabs/` | `/etc/crontab`, `/var/spool/cron/` | `/etc/crontab`, `/var/spool/cron/` |
| Firewall | `/etc/ufw/`, `/etc/nftables.conf` | `/etc/ufw/`, `/etc/nftables.conf` | `/etc/firewalld/` |
| SELinux, AppArmor | `/etc/apparmor.d/` | `/etc/apparmor.d/` (if installed) | `/etc/selinux/config` |
| PAM | `/etc/pam.d/` | `/etc/pam.d/` | `/etc/pam.d/` |
| Login defaults | `/etc/login.defs`, `/etc/default/useradd` | same | same |
| Resource limits | `/etc/security/limits.conf`, `limits.d/` | same | same |
| Login banner, message of the day | `/etc/issue`, `/etc/motd`, `/etc/issue.net` | same | same |
| Shell startup | `~/.bashrc`, `~/.profile`, `/etc/profile`, `/etc/bash.bashrc` | `~/.bashrc`, `~/.bash_profile`, `/etc/profile`, `/etc/bash.bashrc` | `~/.bashrc`, `~/.bash_profile`, `/etc/bashrc` |
| System-wide environment | `/etc/environment` | `/etc/environment` | `/etc/environment` |
| Default shells list | `/etc/shells` | `/etc/shells` | `/etc/shells` |
| Mail aliases | `/etc/aliases` (then `newaliases`) | same | same |
| Per-user SSH | `~/.ssh/config`, `authorized_keys`, `known_hosts` | same | same |
| Per-user app config | `~/.config/`, `~/.local/share/`, `~/.cache/` | same | same |
| Logs | `/var/log/syslog`, `auth.log` | journal | `/var/log/messages`, `secure` |

## 41. Common Errors and What They Mean

| Message | Likely cause and first check |
| --- | --- |
| `Permission denied` | wrong owner or mode (`ls -l`, `namei -l path`), need `sudo`, SELinux or AppArmor (`ausearch -m avc`) |
| `command not found` | not installed, or not in `PATH` (`type cmd`, `echo $PATH`, `pacman -F`, `dnf provides`, `apt-file search`) |
| `No such file or directory` on a script that exists | Windows line endings (`file script`, fix with `dos2unix`) or missing interpreter in the first line |
| `No space left on device` | disk full (`df -h`) or no inodes (`df -i`), or a deleted file still held open (`lsof +L1`) |
| `Device or resource busy` | something is using it (`fuser -vm /mnt`, `lsof +D /dir`) |
| `Read-only file system` | disk error forced read-only (`dmesg \| tail`, `mount \| grep ro,`), run `fsck` |
| `Too many open files` | raise `LimitNOFILE` (systemd) or `ulimit -n`, check with `lsof \| wc -l` |
| `Cannot allocate memory` or process killed | out of memory (`free -h`, `journalctl -k \| grep -i oom`), add swap |
| `Address already in use` | another program owns the port (`ss -ltnp 'sport = :PORT'`) |
| `Connection refused` | nothing is listening, or wrong port (`ss -tulpn` on the server) |
| `Connection timed out` | firewall dropping packets, or wrong IP or routing (`ping`, `traceroute`, firewall rules) |
| `No route to host` | routing, gateway or firewall reject (`ip route`, `ip neigh`) |
| `Could not resolve host` | DNS problem (`resolvectl status`, `dig @1.1.1.1 name`, `/etc/resolv.conf`) |
| `Host key verification failed` | server key changed or reinstalled (`ssh-keygen -R host`), verify it is expected first |
| `Permission denied (publickey)` | wrong key, wrong user, bad permissions on `~/.ssh` or `authorized_keys` (`ssh -v`), `AllowUsers` rule |
| `WARNING: UNPROTECTED PRIVATE KEY FILE` | `chmod 600 keyfile` |
| `sudo: user is not in the sudoers file` | add to `sudo` or `wheel` group, log out and in |
| `Failed to start svc` | `systemctl status svc`, `journalctl -xeu svc`, check config syntax and paths |
| `Unit file changed on disk` | `systemctl daemon-reload` |
| `Job for svc failed` after editing a unit | `systemd-analyze verify /etc/systemd/system/svc.service` |
| Debian: `Could not get lock /var/lib/dpkg/lock` | another apt is running, wait, check `ps aux \| grep apt` |
| Debian: `dpkg was interrupted` | `dpkg --configure -a` |
| Debian: `Unmet dependencies` | `apt --fix-broken install` |
| Debian: `NO_PUBKEY` or `not signed` | add the repo’s key to `/etc/apt/keyrings/` and use `signed-by=` |
| Arch: `failed to commit transaction (conflicting files)` | `pacman -Qo file` to see the owner, resolve, then retry |
| Arch: `invalid or corrupted package (PGP signature)` | `pacman -S archlinux-keyring`, then `pacman-key --populate archlinux` |
| Arch: `failed retrieving file` or 404 | stale mirrors, run `pacman -Syyu` or update with `reflector` |
| Arch: `unable to lock database` | remove `/var/lib/pacman/db.lck` only if no pacman is running |
| Arch: `could not satisfy dependencies` after AUR | rebuild the AUR package against new libraries |
| Fedora: `Failed to download metadata for repo` | `dnf clean all`, check network and mirror, then `dnf makecache` |
| Fedora: `Problem: package requires` | `dnf upgrade --refresh`, `dnf distro-sync`, or `--allowerasing` after reading what it removes |
| Fedora: `Transaction check error` file conflict | `rpm -qf file`, remove the other package first |
| Fedora: service starts but cannot reach files or ports | SELinux label or port (`ls -Z`, `semanage port -l`, `ausearch -m avc`) |
| Any: `Segmentation fault` | corrupted install, bad RAM, or a bug (`journalctl -k`, `coredumpctl`, reinstall the package) |
| Any: screen is stuck | try `Ctrl+q` (it may be paused with `Ctrl+s`), switch TTY with `Ctrl+Alt+F3`, then `pkill` the app |
| Any: boot drops into emergency mode | wrong `fstab` entry (use `nofail`), check `journalctl -xb`, fix `/etc/fstab` |

## 42. Users, PAM and sudo in Depth

| Task | Command |
| --- | --- |
| Look up a user in all sources | `getent passwd name`, `getent group name`, `getent hosts name` |
| Change user’s primary group | `usermod -g group name` |
| Rename group | `groupmod -n new old` |
| Change home directory | `usermod -d /new/home -m name` |
| Set expiry date | `usermod -e 2027-01-31 name`, `chage -E 2027-01-31 name` |
| Change login shell | `chsh -s /bin/zsh`, `usermod -s /bin/zsh name` |
| Change full name | `chfn name` |
| Edit passwd or group safely | `vipw`, `vigr` |
| Check account file consistency | `pwck`, `grpck` |
| Start a shell with another group | `newgrp group`, `sg group -c cmd` |
| Group members | `getent group group`, `members group` |
| Failed login counters | `faillock --user name` (Arch, Fedora), `faillock --user name --reset` |
| Password strength rules | `/etc/security/pwquality.conf` |
| Default password aging | `PASS_MAX_DAYS` and others in `/etc/login.defs` |
| Default umask | `UMASK` in `/etc/login.defs` |
| Skeleton files for new users | `/etc/skel/` |
| Autologin or kill idle sessions | `TMOUT=600` in `/etc/profile.d/timeout.sh` |
| Run a graphical app as root | `pkexec app` |
| Polkit rules | files in `/etc/polkit-1/rules.d/` |
| See who ran sudo | `journalctl _COMM=sudo`, `grep sudo /var/log/auth.log` |
| Sudo timeout | `Defaults timestamp_timeout=15` in sudoers |
| Clear sudo cache | `sudo -k` |
| Run last command as root | `sudo !!` |
| Keep environment | `sudo -E cmd` |
| Edit a file as root with your editor | `sudoedit /etc/file` or `sudo -e /etc/file` |

**sudoers examples** (always with `visudo`, or a file in `/etc/sudoers.d/` checked by `visudo -c`):

```
%wheel ALL=(ALL:ALL) ALL
name ALL=(ALL) NOPASSWD: /usr/bin/systemctl restart myapp
%backup ALL=(root) NOPASSWD: /usr/bin/rsync
Defaults logfile="/var/log/sudo.log"
Defaults use_pty
```

Prefer allowing specific commands with `NOPASSWD` over giving full passwordless root.

**PAM:** files in `/etc/pam.d/`, each line is `type control module`. Common modules: `pam_unix` (passwords), `pam_faillock` (lockout), `pam_pwquality` (password rules), `pam_limits` (resource limits), `pam_google_authenticator` (2FA). Test changes in a second open root session so you cannot lock yourself out.

## 43. Performance Monitoring and Tuning

| Task | Command |
| --- | --- |
| CPU per core | `mpstat -P ALL 1` |
| Per-process CPU, memory, I/O | `pidstat 1`, `pidstat -r 1`, `pidstat -d 1` |
| Overall view | `vmstat 1`, `dstat`, `glances`, `atop` |
| Historical stats | `sar -u 1 5`, `sar -r`, `sar -n DEV`, `sar -q` (needs `sysstat` service) |
| Pressure stall info | `cat /proc/pressure/cpu`, `/proc/pressure/memory`, `/proc/pressure/io` |
| Top memory users | `ps aux --sort=-%mem \| head`, `smem -tk` |
| Kernel memory | `slabtop`, `cat /proc/meminfo` |
| Swap use per process | `grep VmSwap /proc/*/status \| sort -k2 -n \| tail` |
| Page cache drop (testing) | `sync; echo 3 > /proc/sys/vm/drop_caches` |
| CPU profiling | `perf top`, `perf record -g -p PID`, `perf report` |
| System call cost | `strace -c -p PID`, `strace -f -tt -e trace=network cmd` |
| File access tracing | `strace -e trace=openat cmd`, `lsof -p PID` |
| Context switches | `pidstat -w 1` |
| Interrupts | `cat /proc/interrupts`, `watch -n1 cat /proc/softirqs` |
| CPU frequency | `cpupower frequency-info`, `watch -n1 "grep MHz /proc/cpuinfo"` |
| Power profiles | `tuned-adm list`, `tuned-adm profile throughput-performance` (Fedora, also available elsewhere), `powerprofilesctl set performance` |
| Laptop power | `tlp-stat -s`, `powertop` |
| Threads of a process | `ps -eLf \| grep name`, `top -H -p PID` |
| Zombie processes | `ps aux \| awk '$8=="Z"'` |
| Benchmarks | `sysbench cpu run`, `stress-ng --cpu 4 --timeout 60s`, `memtester 1G 1` |

**Kernel tunables** (test with `sysctl -w`, persist in `/etc/sysctl.d/99-tuning.conf`, apply with `sysctl --system`)

| Setting | Purpose |
| --- | --- |
| `vm.swappiness=10` | prefer RAM over swap (default 60) |
| `vm.dirty_ratio=15`, `vm.dirty_background_ratio=5` | when dirty pages are written to disk |
| `vm.vfs_cache_pressure=50` | keep file caches longer |
| `fs.file-max=2097152` | system-wide open file limit |
| `fs.inotify.max_user_watches=524288` | more file watchers (editors, sync tools) |
| `net.core.somaxconn=4096` | bigger listen backlog |
| `net.ipv4.tcp_syncookies=1` | SYN flood protection |
| `net.ipv4.conf.all.rp_filter=1` | drop spoofed source addresses |
| `net.ipv4.conf.all.accept_redirects=0` | ignore ICMP redirects |
| `net.ipv4.icmp_echo_ignore_broadcasts=1` | ignore broadcast pings |
| `net.ipv4.ip_forward=1` | act as a router (only if needed) |
| `net.core.default_qdisc=fq`, `net.ipv4.tcp_congestion_control=bbr` | BBR congestion control |
| `kernel.dmesg_restrict=1` | non-root users cannot read kernel log |
| `kernel.kptr_restrict=2` | hide kernel pointers |
| `kernel.sysrq=0` | disable SysRq (or `1` to allow rescue keys) |

**Rescue keys (SysRq):** with `kernel.sysrq=1`, press `Alt+SysRq` then R E I S U B one at a time to reboot a frozen machine safely.

**I/O scheduler:** `cat /sys/block/sda/queue/scheduler`, change with `echo mq-deadline > /sys/block/sda/queue/scheduler` (use `none` for NVMe).

## 44. Mail Basics for Servers

| Task | Command |
| --- | --- |
| Install Postfix | `apt install postfix`, `pacman -S postfix`, `dnf install postfix` |
| Show changed settings | `postconf -n` |
| Set a value | `postconf -e "myhostname=mail.example.com"` |
| Check config | `postfix check` |
| Mail queue | `postqueue -p`, `mailq` |
| Flush the queue | `postqueue -f` |
| Delete queued mail | `postsuper -d ALL`, `postsuper -d QUEUEID` |
| Read a queued message | `postcat -q QUEUEID` |
| Mail log | `journalctl -u postfix`, `/var/log/mail.log` (Debian), `/var/log/maillog` (Fedora) |
| Send a test mail | `echo "body" \| mail -s "Subject" user@example.com` |
| Test SMTP by hand | `swaks --to user@example.com --server localhost`, `openssl s_client -starttls smtp -connect host:587` |
| Aliases | edit `/etc/aliases`, run `newaliases` |
| Cron and system mail to you | set `MAILTO=you@example.com` in the crontab, forward root mail with an alias |
| Relay through another provider | set `relayhost` and SASL login in `main.cf` |
| DNS checks for deliverability | `dig MX domain`, `dig TXT domain` (SPF), `dig TXT _dmarc.domain`, `dig TXT selector._domainkey.domain` (DKIM) |
| Lightweight outgoing-only option | `msmtp` or `ssmtp` |

## 45. Containers and Images

| Task | Command |
| --- | --- |
| Check Docker version | `docker version` |
| Show Docker system information | `docker info` |
| Run an interactive container | `docker run -it --name name image /bin/bash` |
| Run a container in the background | `docker run -d --name name -p 8080:80 image` |
| Run without a package daemon | `podman run -it image /bin/bash` |
| Run a rootless container | `podman run --rm -it image` |
| List running containers | `docker ps`, `podman ps` |
| List stopped containers too | `docker ps -a`, `podman ps -a` |
| Stop a container | `docker stop name`, `podman stop name` |
| Start a stopped container | `docker start name`, `podman start name` |
| Restart a container | `docker restart name`, `podman restart name` |
| Remove a container | `docker rm name`, `podman rm name` |
| Force-remove a container | `docker rm -f name`, `podman rm -f name` |
| Remove all stopped containers | `docker container prune`, `podman container prune` |
| Open a shell in a running container | `docker exec -it name /bin/bash`, `podman exec -it name /bin/bash` |
| Run one command in a container | `docker exec name command`, `podman exec name command` |
| Attach to a container process | `docker attach name`, `podman attach name` |
| Inspect container settings | `docker inspect name`, `podman inspect name` |
| Follow container logs | `docker logs -f name`, `podman logs -f name` |
| Show container resource usage | `docker stats`, `podman stats` |
| Show container processes | `docker top name`, `podman top name` |
| Copy a file into a container | `docker cp file name:/path`, `podman cp file name:/path` |
| Copy a file out of a container | `docker cp name:/path file`, `podman cp name:/path file` |
| List local images | `docker images`, `podman images` |
| Pull an image | `docker pull image:tag`, `podman pull image:tag` |
| Build an image | `docker build -t name:tag .`, `podman build -t name:tag .` |
| Tag an image | `docker tag image:tag repo/image:tag`, `podman tag image:tag repo/image:tag` |
| Push an image | `docker push repo/image:tag`, `podman push repo/image:tag` |
| Remove an image | `docker rmi image:tag`, `podman rmi image:tag` |
| Remove unused images | `docker image prune -a`, `podman image prune -a` |
| Search container images | `docker search term`, `podman search term` |
| Show image history | `docker history image:tag`, `podman history image:tag` |
| Scan an image for vulnerabilities | `docker scout cves image:tag`, `trivy image image:tag` |
| Export a container filesystem | `docker export name > container.tar`, `podman export name > container.tar` |
| Import a filesystem archive | `docker import container.tar image:tag`, `podman import container.tar image:tag` |
| Save an image archive | `docker save image:tag -o image.tar`, `podman save image:tag -o image.tar` |
| Load an image archive | `docker load -i image.tar`, `podman load -i image.tar` |
| Mount a volume into a container | `docker run -v /host/path:/container/path image`, `podman run -v /host/path:/container/path image` |
| Mount a named volume | `docker run -v volume:/data image`, `podman run -v volume:/data image` |
| Create a named volume | `docker volume create volume`, `podman volume create volume` |
| List volumes | `docker volume ls`, `podman volume ls` |
| Remove a volume | `docker volume rm volume`, `podman volume rm volume` |
| Create a network | `docker network create network`, `podman network create network` |
| List networks | `docker network ls`, `podman network ls` |
| Connect a container to a network | `docker network connect network name`, `podman network connect network name` |
| Show container health | `docker inspect --format '{{json .State.Health}}' name` |
| Start a Docker Compose stack | `docker compose up -d` |
| Stop a Docker Compose stack | `docker compose down` |
| Show Compose service status | `docker compose ps` |
| Follow Compose logs | `docker compose logs -f service` |
| Rebuild Compose images | `docker compose build --no-cache` |

**Minimal Compose file:**

```yaml
services:
  web:
    image: nginx:stable
    ports:
      - "8080:80"
    volumes:
      - ./html:/usr/share/nginx/html:ro
```

## 46. Kubernetes and Helm

| Task | Command |
| --- | --- |
| Show current cluster | `kubectl cluster-info` |
| Show cluster nodes | `kubectl get nodes -o wide` |
| Show pods in the current namespace | `kubectl get pods -o wide` |
| Show all pods in all namespaces | `kubectl get pods -A -o wide` |
| Show resources in a namespace | `kubectl get all -n namespace` |
| Describe a pod | `kubectl describe pod pod-name -n namespace` |
| Describe a node | `kubectl describe node node-name` |
| Open a shell in a pod | `kubectl exec -it pod-name -- /bin/bash` |
| Run one command in a pod | `kubectl exec pod-name -- command` |
| Follow pod logs | `kubectl logs -f pod-name -n namespace` |
| Show logs for a previous container | `kubectl logs pod-name -c container --previous` |
| Stream logs from all matching pods | `kubectl logs -l app=app-name --all-pods=true -f` |
| Apply a manifest | `kubectl apply -f manifest.yaml` |
| Delete resources from a manifest | `kubectl delete -f manifest.yaml` |
| Create a deployment | `kubectl create deployment name --image=image:tag` |
| Scale a deployment | `kubectl scale deployment name --replicas=3` |
| Restart a deployment | `kubectl rollout restart deployment/name` |
| View rollout status | `kubectl rollout status deployment/name` |
| View rollout history | `kubectl rollout history deployment/name` |
| Undo a rollout | `kubectl rollout undo deployment/name` |
| Run a temporary pod | `kubectl run debug --rm -it --image=alpine -- sh` |
| Port-forward a pod | `kubectl port-forward pod/name 8080:80` |
| Port-forward a service | `kubectl port-forward svc/name 8080:80` |
| Copy files to a pod | `kubectl cp file pod-name:/tmp/file` |
| Copy files from a pod | `kubectl cp pod-name:/tmp/file file` |
| Edit a resource | `kubectl edit deployment/name` |
| Show resource YAML | `kubectl get pod/name -o yaml` |
| Show resource JSON | `kubectl get pod/name -o json` |
| Select resources with a label | `kubectl get pods -l app=name` |
| Add a label | `kubectl label pod/name env=production` |
| Watch resources change | `kubectl get pods -w` |
| Show pod events | `kubectl get events --sort-by=.metadata.creationTimestamp` |
| Show pod resource usage | `kubectl top pod -n namespace` |
| Show node resource usage | `kubectl top nodes` |
| List namespaces | `kubectl get namespaces` |
| Create a namespace | `kubectl create namespace name` |
| Switch namespace | `kubectl config set-context --current --namespace=name` |
| Show contexts | `kubectl config get-contexts` |
| Switch cluster context | `kubectl config use-context context-name` |
| Show current context | `kubectl config current-context` |
| Create a service | `kubectl expose deployment/name --port=80 --target-port=8080` |
| List services | `kubectl get svc -A` |
| Create a secret from literals | `kubectl create secret generic name --from-literal=key=value` |
| Create a secret from a file | `kubectl create secret generic name --from-file=file` |
| Create a TLS secret | `kubectl create secret tls name --cert=tls.crt --key=tls.key` |
| List Helm releases | `helm list -A` |
| Add a Helm repository | `helm repo add name URL` |
| Update Helm repositories | `helm repo update` |
| Search Helm charts | `helm search repo term` |
| Install a Helm chart | `helm upgrade --install name repo/chart -n namespace --create-namespace` |
| Uninstall a Helm release | `helm uninstall name -n namespace` |
| Render Helm templates | `helm template name repo/chart -f values.yaml` |
| Validate Kubernetes files | `kubectl apply --dry-run=client -f manifest.yaml` |

## 47. Database Administration

| Task | PostgreSQL | MariaDB/MySQL |
| --- | --- | --- |
| Open a SQL shell | `psql -U user -d database` | `mysql -u user -p database` |
| Connect as the PostgreSQL admin | `sudo -u postgres psql` | `sudo mysql` |
| Test the server | `pg_isready` | `mysqladmin ping` |
| Show server status | `SELECT version();` | `mysqladmin status -u root -p` |
| List databases | `\l` | `SHOW DATABASES;` |
| Switch database | `\c database` | `USE database;` |
| List tables | `\dt` | `SHOW TABLES;` |
| Describe a table | `\d table_name` | `DESCRIBE table_name;` |
| Show running queries | `SELECT * FROM pg_stat_activity;` | `SHOW FULL PROCESSLIST;` |
| Create a database | `createdb database` | `CREATE DATABASE database;` |
| Create a user | `createuser user` | `CREATE USER 'user'@'localhost' IDENTIFIED BY 'password';` |
| Grant database access | `GRANT ALL PRIVILEGES ON DATABASE database TO user;` | `GRANT ALL ON database.* TO 'user'@'localhost';` |
| Apply privilege changes | `-- privileges apply immediately` | `FLUSH PRIVILEGES;` |
| Dump a database | `pg_dump database > database.sql` | `mysqldump -u user -p database > database.sql` |
| Dump all databases | `pg_dumpall > all.sql` | `mysqldump --all-databases > all.sql` |
| Restore a database | `psql database < database.sql` | `mysql -u user -p database < database.sql` |
| Backup as a custom archive | `pg_dump -Fc database > database.dump` | `mysqldump --single-transaction --routines --triggers database > database.sql` |
| Restore a custom archive | `pg_restore -d database database.dump` | `mysql -u user -p database < database.sql` |
| Check database size | `SELECT pg_size_pretty(pg_database_size('database'));` | `SELECT table_schema, ROUND(SUM(data_length+index_length)/1024/1024,2) AS MB FROM information_schema.tables GROUP BY table_schema;` |
| Check table size | `SELECT pg_size_pretty(pg_total_relation_size('table'));` | `SELECT table_name, ROUND((data_length+index_length)/1024/1024,2) AS MB FROM information_schema.tables WHERE table_schema='database';` |
| Find slow queries | `SELECT * FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;` | `SHOW VARIABLES LIKE 'slow_query_log';` |
| Reload server configuration | `SELECT pg_reload_conf();` | `mysqladmin flush-privileges` |
| Stop the database service | `systemctl stop postgresql` | `systemctl stop mariadb` |
| Start the database service | `systemctl start postgresql` | `systemctl start mariadb` |

## 48. Modern Monitoring and Observability

| Task | Command |
| --- | --- |
| Show a live system overview | `btop`, `glances`, `htop` |
| Show process-level network usage | `nethogs`, `iftop` |
| Show interface packet statistics | `ip -s link` |
| Show TCP connection state counts | `ss -s` |
| Show network namespace links | `ip netns list` |
| Enter a network namespace | `ip netns exec name command` |
| Show socket memory usage | `ss -tm` |
| Capture live DNS traffic | `tcpdump -i eth0 udp port 53` |
| Capture one host and write a file | `tcpdump -i eth0 host 192.168.1.10 -w capture.pcap` |
| Read a packet capture | `tcpdump -r capture.pcap` |
| Show HTTP traffic with tshark | `tshark -i eth0 -Y http.request` |
| Test HTTP latency repeatedly | `curl -w '@curl-format.txt' -o /dev/null -s url` |
| Test a TLS certificate | `openssl s_client -connect host:443 -servername host` |
| Show TLS certificate dates | `echo | openssl s_client -connect host:443 2>/dev/null | openssl x509 -noout -dates` |
| Show certificate fingerprint | `openssl x509 -in cert.pem -noout -fingerprint -sha256` |
| Benchmark HTTP throughput | `wrk -t4 -c100 -d30s url`, `ab -n 1000 -c 20 url` |
| Benchmark a disk | `fio --name=test --rw=randrw --size=1G --direct=1 --runtime=30s` |
| Benchmark memory bandwidth | `memtester 1G 1` |
| Show CPU statistics continuously | `mpstat -P ALL 1` |
| Show disk I/O continuously | `iostat -x 1` |
| Show block I/O waits | `pidstat -d 1` |
| Show CPU and context-switch activity | `pidstat -u -w 1` |
| Show context-switch totals | `vmstat 1` |
| Display cgroup resource usage | `systemd-cgtop` |
| Limit memory for a command | `systemd-run --scope -p MemoryMax=1G cmd` |
| Limit CPU for a command | `systemd-run --scope -p CPUQuota=50% cmd` |
| Run Prometheus locally | `podman run -d --name prometheus -p 9090:9090 -v ./prometheus.yml:/etc/prometheus/prometheus.yml:ro docker.io/prom/prometheus` |
| Run Grafana locally | `podman run -d --name grafana -p 3000:3000 docker.io/grafana/grafana` |
| Query Prometheus | `curl http://localhost:9090/api/v1/query?query=up` |
| Send a test Logstash event | `echo '{"message":"test"}' | nc host 5000` |
| View journal metrics | `journalctl --disk-usage` |
| Export a Grafana dashboard | `curl -u admin:password http://localhost:3000/api/dashboards/uid/UID > dashboard.json` |
| Check an endpoint with Nagios plugin style | `check_http -H host -p 443 -S` |
| Monitor uptime and response | `while sleep 5; do curl -fsS -o /dev/null -w '%{http_code}\n' url; done` |

## 49. Shell Automation and CI Helpers

| Task | Command |
| --- | --- |
| Stop a script on errors | `set -euo pipefail` |
| Enable shell tracing | `set -x` |
| Disable shell tracing | `set +x` |
| Read variables safely | `read -r name` |
| Check if a file exists | `[[ -f file ]]` |
| Check if a directory exists | `[[ -d dir ]]` |
| Check if a command exists | `command -v command >/dev/null` |
| Repeat a loop over files | `for file in *; do echo "$file"; done` |
| Read a file line by line | `while IFS= read -r line; do echo "$line"; done < file` |
| Run a function repeatedly | `for i in {1..5}; do function_name "$i"; done` |
| Run commands in parallel | `find . -name '*.tmp' -print0 \| xargs -0 -P4 rm` |
| Retry a command | `for i in {1..5}; do cmd && break || sleep 5; done` |
| Wait for a port | `until nc -z host port; do sleep 2; done` |
| Wait for a URL | `until curl -fsS url >/dev/null; do sleep 2; done` |
| Capture an exit code | `cmd; echo $?` |
| Run only if another command succeeds | `cmd1 && cmd2` |
| Run a fallback command | `cmd1 || cmd2` |
| Print an environment variable | `printf '%s\n' "$VARIABLE"` |
| Export a variable | `export VARIABLE=value` |
| Generate a timestamp | `date -u +%Y-%m-%dT%H:%M:%SZ` |
| Create a temporary directory | `tmpdir=$(mktemp -d)` |
| Trap cleanup on exit | `trap 'rm -rf "$tmpdir"' EXIT` |
| Lock concurrent runs | `flock -n /tmp/job.lock cmd` |
| Run a command with a timeout | `timeout --signal=TERM 30s cmd` |
| Run a command once in CI | `test -n "$CI" && cmd` |
| Mask secrets in shell output | `set +x` |
| Validate YAML | `yamllint file.yaml` |
| Validate JSON | `jq empty file.json` |
| Validate a shell script | `shellcheck script.sh` |
| Format a shell script | `shfmt -w script.sh` |
| Test an Ansible playbook | `ansible-playbook --syntax-check playbook.yml` |
| Run an Ansible playbook | `ansible-playbook -i inventory.ini playbook.yml` |
| Check Ansible hosts | `ansible all -i inventory.ini -m ping` |
| Gather Ansible facts | `ansible all -i inventory.ini -m setup` |
| Copy files with Ansible | `ansible all -i inventory.ini -m copy -a 'src=file dest=/tmp/file'` |
| Install packages with Ansible | `ansible all -i inventory.ini -m package -a 'name=pkg state=latest'` |
| Render a template with Ansible | `ansible all -i inventory.ini -m template -a 'src=file.j2 dest=/tmp/file'` |
