"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailEmitter = void 0;
const node_events_1 = require("node:events");
const send_email_1 = require("./send.email");
const template_email_1 = require("./template.email");
exports.emailEmitter = new node_events_1.EventEmitter();
exports.emailEmitter.on("Confirm_Email", async ({ to, subject = "Verify_Account", code, title = "Confirm_Email" } = {}) => {
    try {
        await (0, send_email_1.sendEmail)({
            to,
            subject,
            html: (0, template_email_1.emailTemplate)({ code, title })
        });
    }
    catch (error) {
        console.log(`Fail to send user email ${error}`);
    }
});
