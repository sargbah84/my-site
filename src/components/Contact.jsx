import React, { useRef, useState } from 'react';
import { FaPhone, FaLocationDot, FaRegEnvelope, FaRegPaperPlane } from 'react-icons/fa6';

const MAX = 1000;

const encode = (data) =>
  Object.keys(data)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(data[k])}`)
    .join('&');

const RULES = {
  email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),
  name: (v) => v.trim().length > 1,
  message: (v) => v.trim().length >= 10,
};

const ERRORS = {
  email: 'Please enter a valid email.',
  name: 'Please tell me your name.',
  message: 'A few more words, please (10+ characters).',
};

const Contact = ({ data }) => {
  const [form, setForm] = useState({ email: '', name: '', message: '' });
  const [bad, setBad] = useState({});
  const [status, setStatus] = useState('idle');
  const [copied, setCopied] = useState('Copy');
  const formRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (bad[name]) setBad({ ...bad, [name]: !RULES[name](value) });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = Object.fromEntries(
      Object.keys(RULES).map((k) => [k, !RULES[k](form[k])])
    );
    setBad(errors);
    if (Object.values(errors).some(Boolean)) {
      formRef.current.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }],
        { duration: 300 }
      );
      return;
    }

    setStatus('sending');

    // Netlify captures submissions posted back to the site root as form-encoded
    // data. The matching static form lives in index.html so the build-time
    // scanner can register it.
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: encode({ 'form-name': 'contact', ...form }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        setStatus('sent');
        setForm({ email: '', name: '', message: '' });
      })
      .catch(() => setStatus('error'));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.contact.email);
      setCopied('Copied!');
    } catch {
      setCopied('Select & copy');
    }
    setTimeout(() => setCopied('Copy'), 1800);
  };

  const field = (name, label, props = {}) => {
    const Tag = props.as || 'input';
    const { as, ...rest } = props;
    return (
      <div className={`float-field${bad[name] ? ' is-bad' : ''}`}>
        <Tag
          id={`contact-${name}`}
          name={name}
          placeholder=" "
          value={form[name]}
          onChange={handleChange}
          {...rest}
        />
        <label htmlFor={`contact-${name}`}>{label}</label>
        {name === 'message' && (
          <span className="float-count">{form.message.length}/{MAX}</span>
        )}
        <div className="float-error">{ERRORS[name]}</div>
      </div>
    );
  };

  return (
    <section className="contact-section position-relative" id="contact">
      <span className="deco-ring deco-ring-contact" aria-hidden="true" />

      <div className="container px-md-0 px-4 position-relative">
        <div className="row align-items-center">
          <div className="col-md-5 mb-4 mb-md-0 reveal">
            <div className="heading-stack">
              <span className="section-ghost" aria-hidden="true">
                connect
                <br />
                with me
              </span>
              <h2 className="section-heading">
                <span className="section-mark" aria-hidden="true" />
                contact me
              </h2>
            </div>
            <p className="section-lead">
              Have a project in mind or just want to say hello? Send a message
              and I will get back to you.
            </p>

            <ul className="contact-list">
              <li>
                <span className="contact-icon"><FaRegEnvelope aria-hidden="true" /></span>
                <a href={`mailto:${data.contact.email}`}>{data.contact.email}</a>
                <button type="button" className="contact-copy" onClick={copyEmail}>{copied}</button>
              </li>
              <li>
                <span className="contact-icon"><FaLocationDot aria-hidden="true" /></span>
                <span>{data.contact.location}</span>
              </li>
              <li>
                <span className="contact-icon"><FaPhone aria-hidden="true" /></span>
                <a href={`mailto:${data.contact.email}`}>Available on request</a>
              </li>
            </ul>
          </div>

          <div className="col-md-7 reveal">
            <form
              ref={formRef}
              className="contact-form"
              name="contact"
              method="POST"
              data-netlify="true"
              netlify-honeypot="bot-field"
              onSubmit={handleSubmit}
              noValidate
            >
              <input type="hidden" name="form-name" value="contact" />
              <p className="d-none">
                <label>
                  Do not fill this out: <input name="bot-field" />
                </label>
              </p>

              {field('email', 'Your email', { type: 'email', autoComplete: 'email' })}
              {field('name', 'Name', { type: 'text', autoComplete: 'name' })}
              {field('message', 'Message', { as: 'textarea', rows: 5, maxLength: MAX })}

              <button
                type="submit"
                className="contact-submit"
                disabled={status === 'sending'}
              >
                <FaRegPaperPlane /> {status === 'sending' ? 'Sending…' : 'Send'}
              </button>

              {status === 'sent' && (
                <p className="form-status form-status-ok" role="status">
                  Thanks! Your message was sent. I&apos;ll get back to you soon.
                </p>
              )}
              {status === 'error' && (
                <p className="form-status form-status-error" role="alert">
                  Something went wrong. Please email {data.contact.email}{' '}
                  directly.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
