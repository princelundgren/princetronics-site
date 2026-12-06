import { CfnOutput, Fn, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import { PublicHostedZone } from 'aws-cdk-lib/aws-route53';
import type { Construct } from 'constructs';
import { DOMAIN } from './zone-access-stack.js';

/**
 * In the hosted zone's account: the Route 53 public hosted zone for the site's domain, retained on
 * stack deletion or replacement so a mistake never drops the authoritative zone.
 */
export class ZoneStack extends Stack {
  constructor(scope: Construct, id: string, props: StackProps) {
    super(scope, id, props);

    const zone = new PublicHostedZone(this, 'Zone', { zoneName: DOMAIN });
    zone.applyRemovalPolicy(RemovalPolicy.RETAIN);

    new CfnOutput(this, 'HostedZoneId', { value: zone.hostedZoneId });
    new CfnOutput(this, 'NameServers', { value: Fn.join(',', zone.hostedZoneNameServers!) });
  }
}
