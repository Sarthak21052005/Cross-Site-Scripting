import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.resetAllMocks();
});

test('renders the URL analysis form', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /cross-site scripting detector/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/website url/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /analyze url/i })).toBeInTheDocument();
});

test('validates an empty URL before making a request', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /analyze url/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/enter a url/i);
  expect(global.fetch).not.toHaveBeenCalled();
});

test('posts URL and renders findings returned by the API', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      success: true,
      url: 'https://example.test/',
      status_code: 200,
      deviation_detected: true,
      features: { inline_scripts: 1, external_scripts: 0, event_handlers: 1 },
      findings: [{ type: 'html_injection_sink', severity: 'medium', message: 'Potential unsafe HTML sink.' }],
      sanitized: false,
      external_script_analysis: [],
    }),
  });

  render(<App />);
  fireEvent.change(screen.getByLabelText(/website url/i), { target: { value: 'https://example.test/' } });
  fireEvent.click(screen.getByRole('button', { name: /analyze url/i }));

  expect(await screen.findByText(/suspicious indicators found/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /html injection sink/i })).toBeInTheDocument();
  expect(screen.getByText(/potential unsafe html sink/i)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    'http://localhost:5000/api/analyze',
    expect.objectContaining({ method: 'POST' })
  );
});

test('shows a useful API error message for a non-success response', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    status: 400,
    json: async () => ({ error: 'URL is required.' }),
  });

  render(<App />);
  fireEvent.change(screen.getByLabelText(/website url/i), { target: { value: 'https://example.test/' } });
  fireEvent.click(screen.getByRole('button', { name: /analyze url/i }));

  expect(await screen.findByRole('alert')).toHaveTextContent(/url is required/i);
});
