# The Orisun Museum: Automated Website Deployment on AWS

![CI/CD](https://github.com/ayomikunphilip/museum-cicd/actions/workflows/deploy.yml/badge.svg)

A multi-page museum website running on AWS EC2 with a custom domain and HTTPS. The infrastructure is created with Terraform, the server is configured with Bash, and every push to `main` is checked, deployed and verified by GitHub Actions. If the health check fails, the previous version is restored automatically.

**Domain:** https://ayomikun.name.ng (may be offline after the project resources are removed)

## Highlights

- **Infrastructure as Code:** EC2 instance, security group and Elastic IP defined in Terraform
- **Automated server setup:** Nginx installed and configured by a Bash script at first boot
- **HTTPS:** free Let's Encrypt certificate with HTTP to HTTPS redirect and automatic renewal
- **Quality gates:** HTML, shell script and Terraform checks must pass before deployment
- **Safe releases:** backup, deploy, health check and automatic rollback

## Architecture

```mermaid
flowchart TB
    dev["Developer laptop<br/>VS Code and WSL"]
    visitor["Visitor's browser"]
    dns["Qservers DNS<br/>ayomikun.name.ng"]
    le["Let's Encrypt"]

    subgraph gh["GitHub"]
        repo["Repository: main branch"]
        actions["GitHub Actions<br/>check, then deploy"]
    end

    subgraph aws["AWS us-east-1"]
        eip["Elastic IP"]
        subgraph ec2["EC2 t3.micro, Ubuntu 24.04<br/>Security group: ports 22, 80, 443"]
            nginx["Nginx"]
            site["Website files<br/>/var/www/html"]
            backup["Previous version<br/>~/backup"]
        end
    end

    dev -->|"git push"| repo
    repo --> actions
    dev -->|"terraform apply"| aws
    actions -->|"SSH and rsync"| eip
    visitor -->|"1. Look up domain"| dns
    visitor -->|"2. HTTPS request"| eip
    eip --> nginx
    nginx --> site
    site -.->|"backup"| backup
    backup -.->|"rollback"| site
    le -->|"SSL certificate"| nginx
```

## CI/CD Pipeline

```mermaid
flowchart TD
    push["Push to main"] --> check{"HTML, ShellCheck and<br/>Terraform checks pass?"}
    check -->|"No"| stop["Stop. Live site unchanged"]
    check -->|"Yes"| backup["Back up current site"]
    backup --> deploy["Deploy with rsync"]
    deploy --> health{"Health check passes?"}
    health -->|"Yes"| live["New version is live"]
    health -->|"No"| rollback["Restore backup.<br/>Run is marked failed"]
```

A failed deployment step after the backup also triggers the rollback.

## Tech Stack

| Area | Tools |
|---|---|
| Cloud | AWS EC2, Elastic IP, Security Groups |
| Infrastructure as Code | Terraform |
| Configuration and scripting | Bash |
| Web server | Nginx |
| Security | Let's Encrypt, Certbot, SSH key authentication |
| CI/CD | GitHub Actions, HTMLHint, ShellCheck, rsync |
| DNS | Qservers |
| Website | HTML, CSS, JavaScript |

## Project Structure

```
museum-cicd/
├── .github/workflows/deploy.yml   # CI/CD pipeline
├── terraform/
│   ├── main.tf                    # AWS resources
│   ├── variables.tf               # Region, instance type, key name
│   └── outputs.tf                 # Public IP
├── scripts/
│   ├── setup.sh                   # Server setup at first boot
│   ├── ssl.sh                     # HTTPS setup
│   ├── backup.sh                  # Save the current site
│   ├── health-check.sh            # Verify pages and assets
│   └── rollback.sh                # Restore the previous site
├── website/                       # Website source
├── screenshots/
└── README.md
```

## How to Reproduce

**Prerequisites:** AWS account and configured AWS CLI, Terraform 1.16 or later, an EC2 key pair named `gha-key` in `us-east-1`, and a domain name. To use your own domain, update `setup.sh`, `ssl.sh` and `health-check.sh`.

1. Create the infrastructure:

   ```bash
   cd terraform
   terraform init
   terraform plan -out=museum.tfplan
   terraform apply museum.tfplan
   ```

2. Point the domain's A record to the `public_ip` output, with `www` pointing to the same place.

3. When DNS has updated, enable HTTPS from the project root:

   ```bash
   ssh -i ~/.ssh/gha-key.pem ubuntu@PUBLIC_IP "sudo bash -s -- YOUR_EMAIL" < scripts/ssl.sh
   ```

4. Add these GitHub Actions secrets:

   | Secret | Value |
   |---|---|
   | `EC2_HOST` | Elastic IP |
   | `EC2_USER` | `ubuntu` |
   | `EC2_SSH_KEY` | Private key contents |

5. Push to `main`, or run the workflow manually from the Actions tab.

6. Remove the resources when finished:

   ```bash
   cd terraform
   terraform destroy
   ```

   Then remove or update the DNS A record.

## Evidence

### Project structure
![Project structure](screenshots/01-project-structure.png)

### Infrastructure created with Terraform
![Terraform apply](screenshots/02-terraform-apply.png)

### EC2 instance running
![EC2 instance](screenshots/03-ec2-running.png)

### Website live over HTTPS
![Live HTTPS website](screenshots/04-live-https.png)

### Successful pipeline run
![Pipeline success](screenshots/05-pipeline-success.png)

### Update delivered by a push
![Live update](screenshots/06-live-update.png)

### Automatic rollback
![Rollback](screenshots/07-rollback.png)

### Quality gate blocking a bad release
![Failed HTML check](screenshots/check-failed.png)

## Challenges and Solutions

| Challenge | Solution |
|---|---|
| The HTML check failed on two images with an empty `src` | Removed the empty attribute. The check had stopped the deployment before it reached the server |
| The certificate renewal test appeared to hang when run from a script | Found that Certbot adds a random delay in non-interactive runs, and disabled it for the test |
| Needed proof that rollback works | Renamed a page on purpose, watched the health check fail and the old version return, then reverted the commit |

## Security Decisions and Limitations

- Private keys and Terraform state are excluded from Git, and deployment values are stored in GitHub Secrets.
- Port 22 is open to the internet so GitHub-hosted runners can connect. Access is by SSH key.
- The pipeline accepts the server's host key at run time. Storing a verified host key would be safer.
- This is a single server, so there is no high availability.
- The backup is on the same server and keeps only the previous version.
- Terraform runs from a laptop with local state.

## Future Improvements

- Replace open SSH with AWS Systems Manager and GitHub OIDC
- Store Terraform state remotely with locking
- Add monitoring and alerts
- Keep versioned releases for rollback to any version
- Add a load balancer and multiple instances for availability

## Author

**Ayomikun Philip Ajayi**

[GitHub](https://github.com/ayomikunphilip) | [LinkedIn](https://linkedin.com/in/ayomikunphilip)
