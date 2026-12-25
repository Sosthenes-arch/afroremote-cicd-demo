# IAM policy for the CloudFront invalidation stage

Add `allow-cloudfront-invalidation.json` as an **inline policy** on your pipeline's service role:

IAM → Roles → `AWSCodePipelineServiceRole-<region>-<pipeline-name>` → Add permissions → Create inline policy → JSON.

Before saving, replace:
- `YOUR_ACCOUNT_ID` (two places) with your 12-digit AWS account ID
- `YOUR_DISTRIBUTION_ID` with your CloudFront distribution ID (starts with `E`)
- `us-east-1` if your pipeline is in another region

Then add a stage after Deploy with a **Commands** action (input artifact: SourceArtifact) that runs the command in `invalidate-command.txt`, with your distribution ID.
