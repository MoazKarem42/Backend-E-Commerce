const nodemailer = require("nodemailer");
const { sendOTPEmail } = require("../../../src/services/email.service");

const transportInstance = nodemailer.createTransport.mock.results[0].value;

describe("email.service", () => {
  it("renders reset-password HTML template with name and OTP and sends email", async () => {
    await sendOTPEmail("buyer@example.com", "654321", "Moaz");

    expect(transportInstance.sendMail).toHaveBeenCalledTimes(1);
    const mailArgs = transportInstance.sendMail.mock.calls[0][0];
    expect(mailArgs.to).toBe("buyer@example.com");
    expect(mailArgs.subject).toBe("Reset Your Password - E-Commerce");
    expect(mailArgs.html).toContain("Moaz");
    expect(mailArgs.html).toContain("654321");
    expect(mailArgs.html).not.toContain("{{NAME}}");
    expect(mailArgs.html).not.toContain("{{OTP}}");
  });
});
