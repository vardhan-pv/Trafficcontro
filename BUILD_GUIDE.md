# Step-by-Step Build Guide

Follow these steps to set up, configure, and build the Smart Traffic Control AI System.

## 1. Prerequisites
Ensure you have the following installed on your system:
- **Node.js** (v18 or later)
- **npm** or **pnpm** (pnpm is recommended)
- **AWS Account** (optional, but required for real cloud integration)

## 2. Initial Setup
Clone the repository and install the necessary dependencies:

```bash
# Install project dependencies
npm install

# The following AWS SDK packages were recently added:
# @aws-sdk/client-s3
# @aws-sdk/client-sagemaker-runtime
```

## 3. Configuration (Environment Variables)
The system uses environment variables for AWS connectivity. Create a `.env.local` file in the root directory:

```env
# AWS Credentials (leave empty to use Mock Mode)
NEXT_PUBLIC_AWS_ACCESS_KEY_ID=your_access_key
NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY=your_secret_key
NEXT_PUBLIC_AWS_REGION=us-east-1

# Service Configuration
NEXT_PUBLIC_S3_BUCKET=traffic-control-telemetry
NEXT_PUBLIC_SAGEMAKER_ENDPOINT=traffic-optimizer-v1
NEXT_PUBLIC_REKOGNITION_API_KEY=your_rekognition_key
```

> [!NOTE]
> If these variables are not provided, the system will automatically fall back to **Mock Mode**, simulating AWS responses for demonstration purposes.

## 4. Running the Development Server
To start the interactive traffic dashboard in development mode:

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the dashboard.

## 5. Building for Production
To create an optimized production build:

```bash
# Build the application
npm run build

# Start the production server
npm run start
```

## 6. Verification
Once the app is running:
1. Click the **Play/Pause** button in the header to start the traffic simulation.
2. Observe the **Monitoring Dashboard** for "S3 Upload" alerts.
3. Check the **System Architecture** panel (Info Panel) to verify that SageMaker and S3 components are "Connected".
4. Monitor the **Signal Control** panel to see AI-driven timing adjustments.

## Troubleshooting
- **Build Errors**: Ensure all dependencies are installed. If you encounter TypeScript errors, run `npm install` again to ensure `@aws-sdk` types are present.
- **AWS Failures**: Check the browser console (F12) for detailed error messages from the AWS SDK. Ensure your IAM user has `s3:PutObject` and `sagemaker:InvokeEndpoint` permissions.
