export type SmtpConfig = {
    host: string;
    port: number;
    secure: boolean;

    user?: string | undefined;
    pass?: string | undefined;

    defaultFrom: string;
};