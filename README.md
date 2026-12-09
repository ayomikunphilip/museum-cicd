<div align="center">

# 🏛️ The Orisun Museum

### One `git push` to check, deploy, test and recover a live website on AWS

![CI/CD](https://github.com/ayomikunphilip/museum-cicd/actions/workflows/deploy.yml/badge.svg)

![AWS](https://img.shields.io/badge/AWS-EC2-FF9900?style=for-the-badge)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![Bash](https://img.shields.io/badge/Bash-4EAA25?style=for-the-badge&logo=gnubash&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![HTTPS](https://img.shields.io/badge/Certbot_%2B_Let's_Encrypt-003A70?style=for-the-badge&logo=letsencrypt&logoColor=white)

![The Orisun Museum live over HTTPS](screenshots/04-live-https.png)

**[How it works](#-how-it-works) · [Proof](#-proof-it-works) · [Decisions](#-engineering-decisions) · [Try it yourself](#-try-it-yourself)**

</div>

---

## 👋 At a Glance

I built the delivery system behind a museum website: the cloud server, its configuration, HTTPS on a custom domain and an automated release pipeline.

| What I delivered | How |
|---|---|
| ☁️ Infrastructure as code | Terraform: EC2, firewall, Elastic IP |
| 🤖 Self-configuring server | Bash script run at first boot |
| 🔒 Secure custom domain | DNS, Certbot, Let's Encrypt |
| ✅ Quality gates | HTML, shell script and Terraform checks |
| ⏪ Self-recovery | Backup, health check, automatic rollback |

🌐 **Domain:** https://ayomikun.name.ng *(may be offline to save cloud costs)*

> 🏺 **About the name:** the site began as *The Aurelian Museum*. I renamed it *The Orisun Museum* (*orísun* is Yoruba for "source" or "origin") and released the change through the pipeline.

---

## 💡 How It Works

**In plain English:** before a new version of the website goes live, it is inspected. A copy of the old version is saved, the new one is published and then tested. If the test fails, the old one goes back.

```mermaid
flowchart TD
    push["📤 A change is pushed"] --> check{"🔍 Is the code OK?"}
    check -->|"No"| stop["🛑 Stop. Nothing changes"]
    check -->|"Yes"| backup["💾 Save the live site"]
    backup --> deploy["🚚 Copy the new site"]
    deploy --> health{"🩺 Do key pages load?"}
    health -->|"Yes"| live["🎉 Release complete"]
    health -->|"No"| rollback["⏪ Restore the old site"]

    classDef good fill:#dcfce7,stroke:#16a34a,color:#111827
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111827
    classDef step fill:#dbeafe,stroke:#2563eb,color:#111827
    class live good
    class stop,rollback bad
    class push,backup,deploy step
```

### 🗺️ Architecture

```mermaid
flowchart LR
    dev["💻 My laptop"]
    gha["⚙️ GitHub Actions"]
    visitor["👤 Visitor"]
    dns["🌍 Qservers DNS"]
    le["🔒 Let's Encrypt"]

    subgraph aws["☁️ AWS us-east-1"]
        server["🖥️ EC2 with Nginx<br/>Elastic IP<br/>Ports 22, 80, 443"]
    end

    dev -->|"Terraform creates"| server
    dev -->|"git push"| gha
    gha -->|"SSH and rsync"| server
    visitor -.->|"finds the IP"| dns
    visitor -->|"HTTPS"| server
    le -->|"certificate via Certbot"| server

    classDef core fill:#ffedd5,stroke:#ea580c,color:#111827
    classDef ci fill:#f3e8ff,stroke:#9333ea,color:#111827
    class server core
    class gha ci
```

### 🔨 The Build, in Order

| Step | What happens | Code |
|---|---|---|
| 1️⃣ **Create** | Terraform builds the server, firewall and fixed IP | [terraform/](terraform) |
| 2️⃣ **Configure** | At first boot, the server installs Nginx and prepares the web folder | [setup.sh](scripts/setup.sh) |
| 3️⃣ **Connect** | The domain is pointed to the server's IP | DNS settings |
| 4️⃣ **Secure** | Certbot installs the certificate and redirects HTTP to HTTPS | [ssl.sh](scripts/ssl.sh) |
| 5️⃣ **Automate** | GitHub Actions handles releases | [deploy.yml](.github/workflows/deploy.yml) |
| 6️⃣ **Protect** | Each release is backed up, tested and reversed if the test fails | [backup](scripts/backup.sh) · [check](scripts/health-check.sh) · [rollback](scripts/rollback.sh) |

---

## 📸 Proof It Works

### ✅ A successful release
![Successful pipeline](screenshots/05-pipeline-success.png)

### 🛑 Bad code stopped before release
![HTML check failure](screenshots/check-failed.png)

### ⏪ A failed release reversed
A page was renamed on purpose. The health check failed and the old site was restored.

![Rollback](screenshots/07-rollback.png)

### 🔄 A change delivered by push
![Live update](screenshots/06-live-update.png)

<details>
<summary><b>🏗️ Infrastructure screenshots</b></summary>

![Project structure](screenshots/01-project-structure.png)
![Terraform apply](screenshots/02-terraform-apply.png)
![EC2 running](screenshots/03-ec2-running.png)

</details>

---

## 🧠 Engineering Decisions

| Decision | Why |
|---|---|
| Terraform, not console clicks | The setup can be recreated and removed reliably |
| Setup script as user data | Web server installation needs no manual work |
| Elastic IP | The address survives a stop and start |
| Checks before deploy | Catches errors before visitors see them |
| `rsync --delete` | The live folder matches the repository's website folder |
| Rollback keeps the run red | Recovery should not hide a failure |
| Email passed to `ssl.sh` | Keeps personal data out of the code |

## 🧩 Problems Solved

- **HTML check failed:** two images had an empty `src`. The release was blocked until they were fixed.
- **Renewal test seemed frozen:** Certbot adds a random delay in scripted runs, so it was disabled for the test.

## ⚠️ Limitations and Next Steps

| Today | Next |
|---|---|
| SSH open to the internet | AWS Systems Manager with GitHub OIDC |
| Server identity trusted at run time | Pin a verified host key |
| Local Terraform state | Remote state with locking |
| One server | Load balancer and multiple instances |
| One backup on the same server | Versioned releases stored elsewhere |

---

## 🚀 Try It Yourself

> [!WARNING]
> AWS resources and domains can cost money. Complete the cleanup step when you finish.

<details>
<summary><b>👉 Open the step-by-step guide</b></summary>

### ✅ What You Need

- Access to an AWS account, with permission to manage EC2 instances, security groups, Elastic IPs and key pairs
- A default VPC in `us-east-1`
- A GitHub account
- A domain name you can manage
- A Linux terminal (Windows users can use WSL Ubuntu)
- [Terraform](https://developer.hashicorp.com/terraform/install) 1.16 or later
- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), Git, SSH, rsync and nslookup

On Ubuntu, this installs the smaller tools:

```bash
sudo apt update
sudo apt install -y git openssh-client rsync dnsutils
```

Check the main tools:

```bash
terraform -version
aws --version
git --version
```

### 1. Connect Your Terminal to AWS

Use whichever sign-in method your account provides, as long as Terraform supports it. For example:

| If you have | Run |
|---|---|
| IAM Identity Center (SSO) | `aws configure sso`, then `export AWS_PROFILE=your-profile` |
| An access key | `aws configure` |
| An existing profile | `export AWS_PROFILE=your-profile` |

Confirm that it works:

```bash
aws sts get-caller-identity
```

You should see the account you intend to use. Never commit or share credentials.

### 2. Create an SSH Key Pair

1. In the AWS Console, select **N. Virginia (us-east-1)** in the same account.
2. Go to **EC2 > Key Pairs > Create key pair**.
3. Name it `gha-key`, choose **RSA** and **.pem**, then create it.
4. Move the downloaded file into place.

On WSL, replace `YOUR_WINDOWS_NAME`:

```bash
mkdir -p ~/.ssh
cp /mnt/c/Users/YOUR_WINDOWS_NAME/Downloads/gha-key.pem ~/.ssh/
chmod 400 ~/.ssh/gha-key.pem
```

On Linux or macOS, copy it from `~/Downloads/` instead.

### 3. Get the Code

1. Click **Fork** on this repository.
2. In your fork, open **Actions** and enable workflows.
3. Clone it:

```bash
git clone https://github.com/YOUR_USERNAME/museum-cicd.git
cd museum-cicd
```

Run the remaining commands from this folder, in the same terminal.

### 4. Set Your Domain

Change `yourdomain.com` in the first line only:

```bash
export DOMAIN="yourdomain.com"
sed -i.bak "s/ayomikun\.name\.ng/$DOMAIN/g" scripts/*.sh
rm scripts/*.bak
grep -n "$DOMAIN" scripts/*.sh
```

Your domain should appear in `setup.sh`, `ssl.sh` and `health-check.sh`.

### 5. Create the Server

```bash
terraform -chdir=terraform init
terraform -chdir=terraform plan -out=museum.tfplan
```

Review the plan. A first run should show **3 to add**. Then:

```bash
terraform -chdir=terraform apply museum.tfplan
export IP=$(terraform -chdir=terraform output -raw public_ip)
echo $IP
```

### 6. Point Your Domain to the Server

In your DNS provider's settings:

| Type | Name | Value |
|---|---|---|
| A | `@` | the IP from step 5 |
| CNAME | `www` | your domain |

Replace any older records for these names. Then check:

```bash
nslookup $DOMAIN 8.8.8.8
nslookup www.$DOMAIN 8.8.8.8
```

Continue only when both show your IP. This can take a few hours.

### 7. Turn On HTTPS

Replace `YOUR_EMAIL`. Running the script accepts the Let's Encrypt terms.

```bash
ssh -i ~/.ssh/gha-key.pem ubuntu@$IP "cloud-init status --wait"
ssh -i ~/.ssh/gha-key.pem ubuntu@$IP "sudo bash -s -- YOUR_EMAIL" < scripts/ssl.sh
```

Type `yes` if asked to trust the server. Expect `status: done`, then a successful certificate message.

### 8. Add GitHub Secrets

In your fork, go to **Settings > Secrets and variables > Actions > New repository secret**:

| Name | Value |
|---|---|
| `EC2_HOST` | your server IP |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | everything shown by `cat ~/.ssh/gha-key.pem` |

Use a key made only for this project.

### 9. Deploy

```bash
git add scripts
git commit -m "Use my own domain"
git push origin main
```

If Git asks who you are, set `git config user.name` and `git config user.email`. If GitHub asks you to sign in, use your usual method, such as a personal access token or SSH key.

When `check` and `deploy` are green in **Actions**, open `https://` followed by your domain. 🎉

### 10. Test the Rollback (Optional)

```bash
git mv website/pages/visit.html website/pages/visit-test.html
git commit -m "Test rollback"
git push origin main
```

The run should fail at **Health check** and restore the old site. Wait for it to finish, then undo the test:

```bash
git revert --no-edit HEAD
git push origin main
```

### 11. Clean Up

```bash
terraform -chdir=terraform destroy
```

Type `yes`. Keep your Terraform state files until this finishes. Then remove the DNS records for the old IP, and delete the key pair if you no longer need it.

### 🆘 Troubleshooting

| Problem | What to check |
|---|---|
| `InvalidKeyPair.NotFound` | The key name, region and account must match |
| `Permission denied (publickey)` | Correct key file, user `ubuntu`, and `chmod 400` |
| `$IP` or `$DOMAIN` is empty | Run its `export` line again |
| Certbot fails | Both names point to the server |
| Pipeline cannot connect | All three secrets are correct and the server is running |
| Health check fails | Every file listed in `health-check.sh` exists |

</details>

---

<div align="center">

### 👨‍💻 Ayomikun Philip Ajayi

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github)](https://github.com/ayomikunphilip)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge)](https://linkedin.com/in/ayomikunphilip)

</div>
