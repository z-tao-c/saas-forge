import { AuditResourceType } from "./audit.resource-type"

type MetadataOptions = {
    filterFields?: string[];
    summaryFields?: string[];
}

export type AuditActionDefinition = {
    code: string;
    resourceType: AuditResourceType;
    baseRiskLevel?: 'low' | 'medium' | 'high' | 'critical';
    metadataOptions?: MetadataOptions;
}