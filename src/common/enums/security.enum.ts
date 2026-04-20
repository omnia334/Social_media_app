
export enum AudienceEnum {
    USER = "USER",
    SYSTEM = "SYSTEM",
}

export enum TokenTypeEnum {
    ACCESS = "ACCESS",
    REFRESH = "REFRESH",
    RESET_PASSWORD = "RESET_PASSWORD"
}

export enum LogoutEnum {
    ALL = "ALL",
    ONLY = "ONLY",
}
export enum HashEnum {
    Bcrypt = 'bcrypt',
    Argon = 'argon',
}