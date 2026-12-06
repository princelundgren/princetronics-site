import { App, Validations } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { AwsSolutionsChecks } from 'cdk-nag';
import { describe, expect, it } from 'vitest';
import { DOMAIN } from '../lib/zone-access-stack.js';
import { ZoneStack } from '../lib/zone-stack.js';
import { testContext } from './test-inputs.js';

function synth(): { app: App; template: Template } {
  const app = new App();
  const stack = new ZoneStack(app, 'PrinceTronics-Zone', {
    env: { account: testContext().zoneAccount, region: 'us-east-1' },
  });
  Validations.of(app).addPlugins(new AwsSolutionsChecks(app));
  return { app, template: Template.fromStack(stack) };
}

describe('ZoneStack', () => {
  it('creates a retained public hosted zone for the site domain', () => {
    const { template } = synth();
    const zones = Object.values(template.findResources('AWS::Route53::HostedZone'));
    expect(zones).toHaveLength(1);
    expect(zones[0].Properties.Name).toBe(`${DOMAIN}.`);
    expect(zones[0].Properties.VPCs).toBeUndefined();
    expect(zones[0].DeletionPolicy).toBe('Retain');
    expect(zones[0].UpdateReplacePolicy).toBe('Retain');
  });

  it('exports the hosted zone id and comma-joined name servers', () => {
    const { template } = synth();
    const [logicalId] = Object.keys(template.findResources('AWS::Route53::HostedZone'));
    template.hasOutput('HostedZoneId', { Value: { Ref: logicalId } });
    template.hasOutput('NameServers', {
      Value: { 'Fn::Join': [',', { 'Fn::GetAtt': [logicalId, 'NameServers'] }] },
    });
  });

  it('passes AwsSolutionsChecks with no errors', () => {
    const { app } = synth();
    const errors = app
      .synth()
      .getStackByName('PrinceTronics-Zone')
      .messages.filter((message) => message.level === 'error');
    expect(errors).toEqual([]);
  });
});
