"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HashEnum = exports.LogoutEnum = exports.TokenTypeEnum = exports.AudienceEnum = void 0;
var AudienceEnum;
(function (AudienceEnum) {
    AudienceEnum["USER"] = "USER";
    AudienceEnum["SYSTEM"] = "SYSTEM";
})(AudienceEnum || (exports.AudienceEnum = AudienceEnum = {}));
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum["ACCESS"] = "ACCESS";
    TokenTypeEnum["REFRESH"] = "REFRESH";
    TokenTypeEnum["RESET_PASSWORD"] = "RESET_PASSWORD";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var LogoutEnum;
(function (LogoutEnum) {
    LogoutEnum["ALL"] = "ALL";
    LogoutEnum["ONLY"] = "ONLY";
})(LogoutEnum || (exports.LogoutEnum = LogoutEnum = {}));
var HashEnum;
(function (HashEnum) {
    HashEnum["Bcrypt"] = "bcrypt";
    HashEnum["Argon"] = "argon";
})(HashEnum || (exports.HashEnum = HashEnum = {}));
