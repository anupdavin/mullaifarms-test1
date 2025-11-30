# Google OAuth Login Setup Guide

This guide will help you set up Google OAuth login for MullaiFarm.

## Prerequisites

- A Google Cloud Platform account
- Access to Google Cloud Console

## Step 1: Create OAuth 2.0 Credentials in Google Cloud Console

1.  **Go to Google Cloud Console**:
    - Visit [https://console.cloud.google.com/](https://console.cloud.google.com/)
    - Sign in with your Google account.

2.  **Create a Project**:
    - Click the project dropdown at the top left.
    - Click **New Project**.
    - Enter a project name (e.g., "MullaiFarm") and click **Create**.
    - Select the newly created project.

3.  **Configure OAuth Consent Screen**:
    - Navigate to **APIs & Services** > **OAuth consent screen**.
    - Select **External** (unless you have a Google Workspace organization) and click **Create**.
    - **App Information**:
        - App name: `MullaiFarm`
        - User support email: Select your email.
    - **Developer Contact Information**:
        - Email addresses: Enter your email.
    - Click **Save and Continue**.
    - **Scopes**: Click **Add or Remove Scopes**.
        - Select `.../auth/userinfo.email`, `.../auth/userinfo.profile`, and `openid`.
        - Click **Update**, then **Save and Continue**.
    - **Test Users**:
        - Click **Add Users** and add your own email address (and any others you want to test with).
        - Click **Save and Continue**.

4.  **Create Credentials**:
    - Navigate to **APIs & Services** > **Credentials**.
    - Click **Create Credentials** > **OAuth client ID**.
    - **Application type**: Select **Web application**.
    - **Name**: `MullaiFarm Web Client`.
    - **Authorized JavaScript origins** (IMPORTANT: Add ALL of these):
        - `http://localhost:3000` (Development)
        - `http://localhost:5173` (Development - Vite default port)
        - `http://localhost:3001` (Development - Alternative port)
        - `https://mullaifarms.com` (Production)
        - `https://www.mullaifarms.com` (Production)
        - `http://mullaifarms.com` (If you use HTTP in production)
        - `http://www.mullaifarms.com` (If you use HTTP in production)
        - **Note**: For mobile browsers, make sure your production domain (with and without www) is added
    - **Authorized redirect URIs**:
        - `http://localhost:3000`
        - `http://localhost:5173`
        - `https://mullaifarms.com`
        - `https://www.mullaifarms.com`
        - `http://mullaifarms.com` (If you use HTTP)
        - `http://www.mullaifarms.com` (If you use HTTP)
    - Click **Create**.

5.  **Get Your Credentials**:
    - You will see a popup with "OAuth client created".
    - Copy the **Client ID** and **Client Secret**.
    - You can also download the JSON file, but you just need these two strings.

## Step 2: Configure Backend

1.  Open `backend/src/main/resources/application.properties`.
2.  Find the Google OAuth Configuration section (around line 91).
3.  Replace the placeholders with your credentials:
    ```properties
    spring.security.oauth2.client.registration.google.client-id=YOUR_COPIED_CLIENT_ID
    spring.security.oauth2.client.registration.google.client-secret=YOUR_COPIED_CLIENT_SECRET
    ```

## Step 3: Configure Frontend

1.  Open `frontend/.env` (create it if it doesn't exist).
2.  Add your Client ID:
    ```
    VITE_GOOGLE_CLIENT_ID=YOUR_COPIED_CLIENT_ID
    ```
    (Note: The frontend only needs the Client ID, not the Secret).

## Step 4: Restart Applications

1.  Restart the backend:
    ```bash
    # In backend terminal
    Ctrl+C
    mvn spring-boot:run
    ```
2.  Restart the frontend:
    ```bash
    # In frontend terminal
    Ctrl+C
    npm run dev
    ```

## Troubleshooting

-   **"Google OAuth not configured"**: Check `application.properties` and ensure you saved the file.
-   **"Invalid Google ID token"**: Ensure the Client ID in `frontend/.env` matches the one in `application.properties`.
-   **"Origin mismatch"** or **"register javascript" error**: 
    - This error occurs when the JavaScript origin (the URL from which you're accessing the site) is not registered in Google Cloud Console.
    - **For mobile browsers**: Make sure you add your production domain (both with and without www) to "Authorized JavaScript origins".
    - **To find your current origin**: Check the URL in your browser's address bar. The origin is the protocol + domain + port (if not default).
    - **Common origins to add**:
        - `https://mullaifarms.com`
        - `https://www.mullaifarms.com`
        - `http://mullaifarms.com` (if using HTTP)
        - `http://www.mullaifarms.com` (if using HTTP)
    - **Important**: Do NOT include the path (e.g., `/login`). Only include the origin (protocol + domain).
    - After adding the origin in Google Cloud Console, wait a few minutes for changes to propagate, then try again.
