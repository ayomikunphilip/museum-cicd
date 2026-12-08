<div align="center">

# 🏛️ The Orisun Museum

### 🚀 Automated Website Deployment on AWS with Terraform, Bash and GitHub Actions

![CI/CD](https://github.com/ayomikunphilip/museum-cicd/actions/workflows/deploy.yml/badge.svg)

![AWS](https://img.shields.io/badge/AWS-EC2-FF9900?style=for-the-badge)
![Terraform](https://img.shields.io/badge/Terraform-IaC-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![Bash](https://img.shields.io/badge/Bash-Scripting-4EAA25?style=for-the-badge&logo=gnubash&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-Web_Server-009639?style=for-the-badge&logo=nginx&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI%2FCD-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![HTTPS](https://img.shields.io/badge/HTTPS-Let's_Encrypt-003A70?style=for-the-badge&logo=letsencrypt&logoColor=white)

🌐 **https://ayomikun.name.ng**

*The live site may be offline after the cloud resources are removed to save cost. See the screenshots below.*

![The Orisun Museum live over HTTPS](screenshots/04-live-https.png)

</div>

---

## 📖 What Is This Project?

This project takes a museum website from a folder on a laptop to a **secure, live website on the internet**.

After the first setup, publishing a change takes one command: `git push`. The pipeline then checks the code, backs up the live site, deploys the new version and tests it. **If the test fails, the old version comes back automatically.**

## ✨ Key Features

| | Feature | What it means |
|---|---|---|
| 🏗️ | Infrastructure as Code | Terraform creates the server, firewall and fixed IP |
| 🤖 | Automated server setup | A Bash script installs and configures Nginx at first boot |
| 🔒 | HTTPS | Free SSL certificate with automatic renewal |
| 🌍 | Custom domain | A real domain name points to the server |
| ✅ | Quality checks | Bad HTML, scripts or Terraform stop the deployment |
| 💾 | Backup | The current site is saved before each release |
| 🩺 | Health check | Important pages and files are tested after each release |
| ⏪ | Automatic rollback | A failed release is undone |

## 🎯 Skills Demonstrated

- ☁️ **Cloud:** provisioning EC2, security groups and Elastic IPs on AWS
- 🏗️ **Infrastructure as Code:** writing, validating and applying Terraform
- 🐚 **Linux and Bash:** automating server setup, SSL, backup, testing and rollback
- 🌐 **Networking:** DNS records, ports, SSH keys and HTTPS
- ⚙️ **CI/CD:** a two-stage GitHub Actions pipeline with quality gates
- 🛡️ **Reliability:** backups, health checks and automatic rollback
- 🔐 **Security basics:** secrets management and keeping keys and state out of Git
- 🧩 **Troubleshooting:** solving real issues during the build (see below)

---

## 🗺️ Architecture

```mermaid
flowchart TB
    dev["💻 Developer laptop<br/>VS Code and WSL"]
    visitor["👤 Visitor"]
    dns["🌍 Qservers DNS<br/>ayomikun.name.ng"]
    le["🔒 Let's Encrypt"]

    subgraph gh["🐙 GitHub"]
        repo["📦 Repository"]
        actions["⚙️ GitHub Actions"]
    end

    subgraph aws["☁️ AWS us-east-1"]
        eip["📌 Elastic IP"]
        subgraph ec2["🖥️ EC2 t3.micro, Ubuntu 24.04<br/>🛡️ Ports 22, 80, 443"]
            nginx["🌐 Nginx"]
            site["📁 /var/www/html"]
            backup["💾 ~/backup"]
        end
    end

    dev -->|"git push"| repo
    repo --> actions
    dev -->|"terraform apply"| aws
    actions -->|"SSH and rsync"| eip
    visitor -->|"1. Find the IP"| dns
    visitor -->|"2. HTTPS"| eip
    eip --> nginx
    nginx --> site
    site -.->|"backup"| backup
    backup -.->|"rollback"| site
    le -->|"certificate"| nginx

    classDef blue fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef orange fill:#ffedd5,stroke:#ea580c,color:#111827
    classDef green fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef purple fill:#f3e8ff,stroke:#9333ea,color:#111827
    class dev,visitor blue
    class eip,nginx,site,backup orange
    class dns,le green
    class repo,actions purple
```

## 🔁 CI/CD Pipeline

```mermaid
flowchart TD
    push["📤 git push to main"] --> check{"🔍 Checks pass?"}
    check -->|"No"| stop["🛑 Stop. Live site unchanged"]
    check -->|"Yes"| backup["💾 Back up live site"]
    backup --> deploy["🚚 Copy new files"]
    deploy --> health{"🩺 Healthy?"}
    health -->|"Yes"| live["🎉 New version is live"]
    health -->|"No"| rollback["⏪ Restore backup"]

    classDef good fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef step fill:#dbeafe,stroke:#2563eb,color:#111827
    class live good
    class stop,rollback bad
    class push,backup,deploy step
```

A failure while copying files also triggers the rollback.

---

## 🧰 Tools and Why I Used Them

| Tool | Job in this project |
|---|---|
| ☁️ **AWS EC2** | The virtual server that hosts the website |
| 📌 **Elastic IP** | Keeps the server's public address fixed |
| 🛡️ **Security Group** | Firewall for SSH (22), HTTP (80) and HTTPS (443) |
| 🏗️ **Terraform** | Creates the AWS resources from code |
| 🐚 **Bash** | Automates setup, SSL, backup, testing and rollback |
| 🌐 **Nginx** | Sends the website to visitors |
| 🔒 **Certbot** | Gets and installs the Let's Encrypt certificate |
| ⚙️ **GitHub Actions** | Runs the pipeline on every push |
| 🔄 **rsync** | Copies the website and removes deleted files |

---

## 🏗️ What Terraform Creates

All infrastructure lives in the `terraform/` folder.

| Terraform block | What it does |
|---|---|
| `data "aws_ami" "ubuntu"` | Finds the latest official Ubuntu 24.04 image from Canonical |
| `aws_security_group.web` | Allows ports 22, 80 and 443 in, and all traffic out |
| `aws_instance.web` | A `t3.micro` server using the `gha-key` key pair, with `setup.sh` as user data |
| `aws_eip.web` | A fixed public IP attached to the server |
| `output "public_ip"` | Prints the IP after `terraform apply`, ready for DNS |

Settings such as the region, instance type and key name are in `variables.tf`, so they can change without editing the main code.

---

## ⚙️ How the Pipeline Works

The workflow is in `.github/workflows/deploy.yml`. It runs on every push to `main`, and can also be started by hand from the **Actions** tab.

It has two jobs. `deploy` only starts if `check` passes.

### 🔍 Job 1: `check`

| Step | What it does |
|---|---|
| Check HTML | `htmlhint` scans every page for mistakes |
| Check Bash scripts | `shellcheck` finds bugs and risky patterns in the scripts |
| Check Terraform | `terraform fmt -check` and `terraform validate` confirm the code is tidy and valid |

### 🚀 Job 2: `deploy`

| Step | What it does |
|---|---|
| Set up SSH | Writes the private key from GitHub Secrets and trusts the server's host key |
| Back up current site | Runs `backup.sh` on the server over SSH |
| Deploy website | `rsync` copies the `website/` folder to `/var/www/html` |
| Health check | Runs `health-check.sh` against the live HTTPS site |
| Roll back on failure | Runs `rollback.sh`, but only if a step failed and the backup succeeded |

### 🛡️ Safety settings in the workflow

- `permissions: contents: read` gives the pipeline only the access it needs
- `concurrency: production` stops two deployments from running at the same time
- Secrets are passed as environment variables, never written into the code

---

## 🐚 Bash Scripts Explained

Five small scripts do the repetitive work. Each has one job.

| Script | Runs where | Runs when |
|---|---|---|
| `setup.sh` | EC2 server | Once, at first boot |
| `ssl.sh` | EC2 server | Once per new server, started by you |
| `backup.sh` | EC2 server | Before every deployment |
| `health-check.sh` | GitHub runner | After every deployment |
| `rollback.sh` | EC2 server | When a deployment fails |

> 💡 `set -euo pipefail` makes a script stop when a command fails, a variable is missing or part of a pipe breaks. `setup.sh` also uses `-x`, which prints each command to help with troubleshooting.

### 1️⃣ `setup.sh`: prepare the server

Terraform passes this script to EC2 as **user data**, so it runs automatically.

- Installs **Nginx** and **rsync**
- Adds the domain name to the Nginx settings using `sed`
- Gives the `ubuntu` user ownership of `/var/www/html`, so deployments don't need `sudo`
- Tests the Nginx settings with `nginx -t`
- Enables and restarts Nginx

### 2️⃣ `ssl.sh`: turn on HTTPS

- Takes your email as an argument, so it is not saved in the repository
- Installs **Certbot**
- Requests a certificate for the domain and `www`
- Redirects HTTP visitors to HTTPS
- Runs a **dry run** to test automatic renewal, without Certbot's random delay

### 3️⃣ `backup.sh`: save the live site

```bash
rsync -a --delete /var/www/html/ "$HOME/backup/"
```

Makes `~/backup` an exact copy of the live site. `-a` keeps the file structure and details, and `--delete` removes old files from the copy.

### 4️⃣ `health-check.sh`: test the release

- Loops through the main pages, the CSS file and the JavaScript file
- Requests each one over HTTPS with `curl`
- `--fail` treats errors such as `404` as failures
- `--max-time 15` stops a request that hangs
- Any failure ends the script with an error, which starts the rollback

It confirms that files load. It does not test how pages look or behave.

### 5️⃣ `rollback.sh`: undo a bad release

- Confirms that a backup with an `index.html` exists
- Copies the backup back to `/var/www/html`

The GitHub run stays **red** after a rollback, so the failure is not hidden.

---

## 📂 Project Structure

```
museum-cicd/
├── .github/workflows/deploy.yml   # ⚙️ Pipeline
├── terraform/
│   ├── main.tf                    # 🏗️ AWS resources
│   ├── variables.tf               # 🔧 Settings
│   └── outputs.tf                 # 📤 Public IP
├── scripts/                       # 🐚 Five Bash scripts
├── website/                       # 🏛️ HTML, CSS, JavaScript, images
├── screenshots/                   # 📸 Evidence
└── README.md
```

---

## 🧑‍🎓 Reproduce It Step by Step

> [!WARNING]
> AWS may charge you for the server, disk and public IP. Complete **Step 10** when you finish. A domain name may also cost money.

### ✅ Before you start

You need:

- An [AWS account](https://aws.amazon.com/) and an IAM user allowed to manage EC2
- A [GitHub account](https://github.com/)
- A domain name you own
- A Linux terminal (Windows users can use WSL Ubuntu)
- [Terraform](https://developer.hashicorp.com/terraform/install) 1.16 or later
- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), Git and rsync

Check your tools:

```bash
terraform -version
aws --version
git --version
rsync --version
```

Each command should print a version number.

### Step 1: Connect your terminal to AWS

Create an access key for your IAM user (**IAM > Users > your user > Security credentials > Create access key**), then run:

```bash
aws configure
```

Enter the key, the secret, region `us-east-1` and output `json`. Confirm:

```bash
aws sts get-caller-identity
```

You should see your account and user. Never share your access keys.

### Step 2: Create an SSH key pair

1. In the AWS Console, select **N. Virginia (us-east-1)**.
2. Go to **EC2 > Key Pairs > Create key pair**.
3. Name it `gha-key`, choose **RSA** and **.pem**, then create it.
4. Move the downloaded file into your Linux home folder. WSL users, replace `YOUR_NAME`:

```bash
mkdir -p ~/.ssh
cp /mnt/c/Users/YOUR_NAME/Downloads/gha-key.pem ~/.ssh/
chmod 400 ~/.ssh/gha-key.pem
```

### Step 3: Get the code

1. Click **Fork** at the top of this repository.
2. In your fork, open the **Actions** tab and enable workflows if asked.
3. Clone your fork, replacing `YOUR_USERNAME`:

```bash
git clone https://github.com/YOUR_USERNAME/museum-cicd.git
cd museum-cicd
```

### Step 4: Use your own domain

Replace `yourdomain.com` with your domain:

```bash
sed -i 's/ayomikun\.name\.ng/yourdomain.com/g' scripts/*.sh
grep -n "yourdomain.com" scripts/*.sh
```

You should see your domain in `setup.sh`, `ssl.sh` and `health-check.sh`.

### Step 5: Create the server

```bash
cd terraform
terraform init
terraform plan -out=museum.tfplan
```

The plan should show **3 to add**. Then:

```bash
terraform apply museum.tfplan
cd ..
```

Copy the `public_ip` from the output.

### Step 6: Point your domain to the server

In your domain provider's DNS settings:

| Type | Name | Value |
|---|---|---|
| A | `@` | your `public_ip` |
| CNAME | `www` | your domain |

Edit existing records instead of adding duplicates. Wait until both commands show your IP:

```bash
nslookup yourdomain.com 8.8.8.8
nslookup www.yourdomain.com 8.8.8.8
```

### Step 7: Turn on HTTPS

Check that the server finished its setup:

```bash
ssh -i ~/.ssh/gha-key.pem ubuntu@PUBLIC_IP "cloud-init status --wait && systemctl is-active nginx"
```

You should see `status: done` and `active`. Then run:

```bash
ssh -i ~/.ssh/gha-key.pem ubuntu@PUBLIC_IP "sudo bash -s -- YOUR_EMAIL" < scripts/ssl.sh
```

By running it, you agree to the Let's Encrypt terms. You should see **Successfully received certificate**.

### Step 8: Add GitHub Secrets

In your fork, go to **Settings > Secrets and variables > Actions > New repository secret**:

| Name | Value |
|---|---|
| `EC2_HOST` | your `public_ip` |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | everything shown by `cat ~/.ssh/gha-key.pem` |

### Step 9: Deploy

```bash
git add scripts
git commit -m "Use my own domain"
git push origin main
```

Open the **Actions** tab. When `check` and `deploy` are green, visit `https://yourdomain.com`. 🎉

**Try the rollback:**

```bash
git mv website/pages/visit.html website/pages/visit-test.html
git commit -m "Test rollback"
git push origin main
```

The run should fail at **Health check**, then restore the old site. Wait for it to finish, then undo the test:

```bash
git revert --no-edit HEAD
git push origin main
```

### Step 10: Clean up 🧹

```bash
cd terraform
terraform destroy
```

Type `yes`. Keep your Terraform state files until this finishes. Then remove the DNS records that point to the old IP. The key pair you made by hand stays in AWS until you delete it.

---

## 🆘 Troubleshooting

<details>
<summary><b>Click to see common problems and fixes</b></summary>

| Problem | What to check |
|---|---|
| `InvalidKeyPair.NotFound` | Key name, region and AWS account must match |
| `Permission denied (publickey)` | Correct `.pem` file, user `ubuntu`, and `chmod 400` |
| Certbot fails | DNS points to the server and ports 80 and 443 are open |
| HTML check fails | Open the step log for the file and line number |
| Health check fails | HTTPS works and every listed file exists |
| Pipeline cannot connect | Secrets are correct and the server is running |

</details>

---

## 📸 Project Evidence

### 🗂️ Project structure
![Project structure](screenshots/01-project-structure.png)

### 🏗️ Terraform apply
![Terraform apply](screenshots/02-terraform-apply.png)

### 🖥️ EC2 instance running
![EC2 instance](screenshots/03-ec2-running.png)

### ✅ Successful pipeline
![Pipeline success](screenshots/05-pipeline-success.png)

### 🔄 Live update after a push
![Live update](screenshots/06-live-update.png)

### 🛑 Bad code blocked
![Failed HTML check](screenshots/check-failed.png)

### ⏪ Automatic rollback
![Rollback](screenshots/07-rollback.png)

---

## 🧩 Challenges I Solved

| Challenge | Solution |
|---|---|
| Terraform setup was using the wrong AWS user | Switched profiles and confirmed with `get-caller-identity` |
| The expected SSH key was not found | Corrected the key pair name to `gha-key` |
| HTML check failed on empty image `src` attributes | Removed them. The check had blocked the deployment |
| Certificate renewal test appeared to hang | Disabled Certbot's random delay for the scripted dry run |
| Personal email was hard-coded in `ssl.sh` | Changed the script to take the email as an argument |

## 📚 What I Learned

- Quality checks are worth it: the pipeline caught a real HTML bug before it reached users
- Small single-purpose scripts are easier to test, reuse and explain than one big script
- A deployment is not finished until it is verified, and a failed one should undo itself
- DNS changes take time to spread, so they should be done early

## 🔐 Security and Limitations

- ✅ Private keys and Terraform state are excluded from Git
- ✅ Deployment values are stored in GitHub Secrets
- ⚠️ Port 22 is open to the internet so GitHub runners can connect
- ⚠️ The pipeline trusts the server's host key at run time
- ⚠️ One server only, so there is no high availability
- ⚠️ The backup is on the same server and holds one previous version
- ⚠️ Terraform state is stored locally

## 🔭 Future Improvements

- [ ] Replace open SSH with AWS Systems Manager and GitHub OIDC
- [ ] Store Terraform state remotely
- [ ] Add monitoring and alerts
- [ ] Keep several release versions
- [ ] Add a load balancer and more than one server

---

<div align="center">

## 👨‍💻 Author

**Ayomikun Philip Ajayi**

[![GitHub](https://img.shields.io/badge/GitHub-ayomikunphilip-181717?style=for-the-badge&logo=github)](https://github.com/ayomikunphilip)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge)](https://linkedin.com/in/ayomikunphilip)

⭐ **If this helped you, please star the repository!**

</div>
