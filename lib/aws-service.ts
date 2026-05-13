import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { SageMakerRuntimeClient, InvokeEndpointCommand } from "@aws-sdk/client-sagemaker-runtime";

interface AwsConfig {
  region: string;
  s3Bucket?: string;
  sageMakerEndpoint?: string;
  isMock: boolean;
}

class AwsService {
  private static instance: AwsService;
  private s3Client: S3Client | null = null;
  private sageMakerClient: SageMakerRuntimeClient | null = null;
  private config: AwsConfig;

  private constructor() {
    this.config = {
      region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
      s3Bucket: process.env.NEXT_PUBLIC_S3_BUCKET,
      sageMakerEndpoint: process.env.NEXT_PUBLIC_SAGEMAKER_ENDPOINT,
      isMock: !process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID,
    };

    if (!this.config.isMock) {
      this.s3Client = new S3Client({
        region: this.config.region,
        credentials: {
          accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY!,
        },
      });

      this.sageMakerClient = new SageMakerRuntimeClient({
        region: this.config.region,
        credentials: {
          accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY!,
        },
      });
    }
  }

  public static getInstance(): AwsService {
    if (!AwsService.instance) {
      AwsService.instance = new AwsService();
    }
    return AwsService.instance;
  }

  /**
   * Uploads simulation telemetry to S3
   */
  public async uploadTelemetry(data: any): Promise<{ success: boolean; url?: string; error?: string }> {
    if (this.config.isMock) {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log("[Mock S3] Telemetry uploaded:", data);
      return { success: true, url: `s3://${this.config.s3Bucket || "mock-bucket"}/telemetry-${Date.now()}.json` };
    }

    try {
      const key = `telemetry/traffic-${Date.now()}.json`;
      const command = new PutObjectCommand({
        Bucket: this.config.s3Bucket,
        Key: key,
        Body: JSON.stringify(data),
        ContentType: "application/json",
      });

      await this.s3Client!.send(command);
      return { success: true, url: `s3://${this.config.s3Bucket}/${key}` };
    } catch (error: any) {
      console.error("S3 Upload Error:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Gets congestion prediction from SageMaker
   */
  public async predictCongestion(payload: any): Promise<{ prediction: number; confidence: number; latency: number }> {
    const startTime = performance.now();

    if (this.config.isMock) {
      await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 200));
      const latency = performance.now() - startTime;
      // Mock ML logic: predictable but slightly noisy
      const prediction = Math.min(100, Math.max(0, (payload.currentCongestion || 50) + (Math.random() * 10 - 5)));
      return { prediction, confidence: 0.85 + Math.random() * 0.1, latency };
    }

    try {
      const command = new InvokeEndpointCommand({
        EndpointName: this.config.sageMakerEndpoint,
        Body: Buffer.from(JSON.stringify(payload)),
        ContentType: "application/json",
      });

      const response = await this.sageMakerClient!.send(command);
      const result = JSON.parse(new TextDecoder().decode(response.Body));
      const latency = performance.now() - startTime;

      return {
        prediction: result.prediction,
        confidence: result.confidence || 0.9,
        latency,
      };
    } catch (error) {
      console.error("SageMaker Prediction Error:", error);
      const latency = performance.now() - startTime;
      return { prediction: 0, confidence: 0, latency };
    }
  }

  /**
   * Gets signal optimization recommendation from SageMaker
   */
  public async getOptimizationRecommendation(payload: any): Promise<{ recommendedTiming: number; expectedImprovement: number; latency: number }> {
    const startTime = performance.now();

    if (this.config.isMock) {
      await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 300));
      const latency = performance.now() - startTime;
      return {
        recommendedTiming: Math.floor(Math.random() * 30) + 30,
        expectedImprovement: 10 + Math.random() * 15,
        latency,
      };
    }

    try {
      const command = new InvokeEndpointCommand({
        EndpointName: this.config.sageMakerEndpoint, // Assuming same or different endpoint
        Body: Buffer.from(JSON.stringify({ ...payload, task: "optimize" })),
        ContentType: "application/json",
      });

      const response = await this.sageMakerClient!.send(command);
      const result = JSON.parse(new TextDecoder().decode(response.Body));
      const latency = performance.now() - startTime;

      return {
        recommendedTiming: result.recommendedTiming,
        expectedImprovement: result.improvement,
        latency,
      };
    } catch (error) {
      console.error("SageMaker Optimization Error:", error);
      return { recommendedTiming: 45, expectedImprovement: 0, latency: performance.now() - startTime };
    }
  }

  public isMocked(): boolean {
    return this.config.isMock;
  }
}

export default AwsService;
