export const getGmailComposeUrl = ({
  to,
  subject,
  body,
  from,
}: {
  to: string;
  subject: string;
  body: string;
  from?: string;
}) => {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to,
    su: subject,
    body,
  });

  if (from) {
    params.set('authuser', from);
  }

  return `https://mail.google.com/mail/?${params.toString()}`;
};
