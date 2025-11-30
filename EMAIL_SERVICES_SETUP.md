# Free Email Services Setup Guide

This guide shows how to configure free email services for sending password reset emails.

## Option 1: Gmail SMTP (Free - 500 emails/day)

### Setup Steps:
1. Enable 2-Step Verification on your Google Account
2. Generate App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "MullaiFarm" and generate
   - Copy the 16-character password

### Configuration in `application.properties`:
```properties
app.email.mode=smtp
app.email.enabled=true

spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-16-char-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Limits:** 500 emails/day per account

---

## Option 2: SendGrid (Free - 100 emails/day)

### Setup Steps:
1. Sign up at: https://sendgrid.com
2. Verify your email address
3. Create API Key:
   - Go to Settings → API Keys
   - Create API Key with "Full Access" or "Mail Send" permissions
   - Copy the API key

### Configuration in `application.properties`:
```properties
app.email.mode=smtp
app.email.enabled=true

spring.mail.host=smtp.sendgrid.net
spring.mail.port=587
spring.mail.username=apikey
spring.mail.password=YOUR_SENDGRID_API_KEY
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Limits:** 100 emails/day (free tier)

---

## Option 3: Brevo (formerly Sendinblue) - Free - 300 emails/day

### Setup Steps:
1. Sign up at: https://www.brevo.com
2. Verify your email
3. Go to SMTP & API → SMTP
4. Copy your SMTP credentials

### Configuration in `application.properties`:
```properties
app.email.mode=smtp
app.email.enabled=true

spring.mail.host=smtp-relay.brevo.com
spring.mail.port=587
spring.mail.username=YOUR_BREVO_EMAIL
spring.mail.password=YOUR_BREVO_SMTP_KEY
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Limits:** 300 emails/day (free tier)

---

## Option 4: Mailgun (Free - 1,000 emails/month after trial)

### Setup Steps:
1. Sign up at: https://www.mailgun.com
2. Verify your domain (or use sandbox domain for testing)
3. Get SMTP credentials from Dashboard → Sending → Domain Settings

### Configuration in `application.properties`:
```properties
app.email.mode=smtp
app.email.enabled=true

spring.mail.host=smtp.mailgun.org
spring.mail.port=587
spring.mail.username=postmaster@YOUR_DOMAIN.mailgun.org
spring.mail.password=YOUR_MAILGUN_PASSWORD
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Limits:** 5,000 emails/month (first 3 months), then 1,000/month

---

## Option 5: Amazon SES (Free - 62,000/month if on EC2)

### Setup Steps:
1. Sign up for AWS account
2. Go to Amazon SES console
3. Verify your email address or domain
4. Get SMTP credentials from SES → SMTP Settings

### Configuration in `application.properties`:
```properties
app.email.mode=smtp
app.email.enabled=true

spring.mail.host=email-smtp.REGION.amazonaws.com
spring.mail.port=587
spring.mail.username=YOUR_SES_SMTP_USERNAME
spring.mail.password=YOUR_SES_SMTP_PASSWORD
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Limits:** 62,000 emails/month (if running on EC2), otherwise pay-as-you-go

---

## Recommendation

For **development/testing**: Use **Gmail SMTP** (easiest, already configured)
For **production**: Use **Brevo** or **SendGrid** (better deliverability, more professional)

---

## Testing Your Configuration

1. Update `application.properties` with your chosen service
2. Restart backend server
3. Go to `/forgot-password` page
4. Enter a test email
5. Check if email is received (or check console logs if still in console mode)

---

## Troubleshooting

### Gmail Issues:
- Make sure 2-Step Verification is enabled
- Use App Password, not regular password
- Check if "Less secure app access" is needed (older accounts)

### SendGrid Issues:
- Verify your email address first
- Check API key permissions
- Ensure you're using `apikey` as username

### General Issues:
- Check firewall/network allows SMTP ports (587, 465)
- Verify credentials are correct
- Check spam folder
- Review backend logs for error messages

---

## Current Configuration

Your current setup uses **console mode** (emails are logged, not sent):
```properties
app.email.mode=console
app.email.enabled=false
```

To enable real emails, change to:
```properties
app.email.mode=smtp
app.email.enabled=true
```

And add the SMTP configuration for your chosen service above.

