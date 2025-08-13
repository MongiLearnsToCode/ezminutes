import { render, screen, fireEvent } from '@testing-library/react';
import { MeetingInput } from './MeetingInput';

// Mock the components we import
jest.mock('@/components/FileUpload', () => ({
  FileUpload: (props: any) => {
    const { onFileUpload, onFileRemove, uploadedFile } = props;
    return (
      <div data-testid="file-upload-mock">
        <button onClick={() => onFileUpload(new File([''], 'test.txt'))}>Upload File</button>
        <button onClick={onFileRemove}>Remove File</button>
        {uploadedFile && <span>File Uploaded</span>}
      </div>
    );
  },
}));

jest.mock('@/components/ui/textarea', () => ({
  Textarea: (props: any) => {
    const { value, onChange, placeholder, ...rest } = props;
    return (
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        data-testid="meeting-textarea"
        {...rest}
      />
    );
  },
}));

jest.mock('@/components/ui/button', () => ({
  Button: (props: any) => {
    const { children, onClick, disabled, size, ...rest } = props;
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        data-testid="generate-button"
        {...rest}
      >
        {children}
      </button>
    );
  },
}));

describe('MeetingInput', () => {
  const mockProps = {
    textInput: '',
    uploadedFile: null,
    isProcessing: false,
    onTextInputChange: jest.fn(),
    onFileUpload: jest.fn(),
    onFileRemove: jest.fn(),
    onGenerate: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component correctly', () => {
    render(<MeetingInput {...mockProps} />);

    expect(screen.getByTestId('file-upload-mock')).toBeInTheDocument();
    expect(screen.getByTestId('meeting-textarea')).toBeInTheDocument();
    expect(screen.getByTestId('generate-button')).toBeInTheDocument();
    expect(screen.getByText('Generate Minutes')).toBeInTheDocument();
  });

  it('displays the text input value', () => {
    const props = {
      ...mockProps,
      textInput: 'Sample meeting notes',
    };

    render(<MeetingInput {...props} />);

    const textarea = screen.getByTestId('meeting-textarea') as HTMLTextAreaElement;
    expect(textarea.value).toBe('Sample meeting notes');
  });

  it('calls onTextInputChange when text is entered', () => {
    render(<MeetingInput {...mockProps} />);

    const textarea = screen.getByTestId('meeting-textarea');
    fireEvent.change(textarea, { target: { value: 'New meeting notes' } });

    expect(mockProps.onTextInputChange).toHaveBeenCalledWith('New meeting notes');
  });

  it('disables the generate button when there is no input', () => {
    render(<MeetingInput {...mockProps} />);

    const button = screen.getByTestId('generate-button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it('enables the generate button when there is text input', () => {
    const props = {
      ...mockProps,
      textInput: 'Meeting notes',
    };

    render(<MeetingInput {...props} />);

    const button = screen.getByTestId('generate-button') as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });

  it('enables the generate button when there is an uploaded file', () => {
    const file = new File([''], 'test.txt');
    const props = {
      ...mockProps,
      uploadedFile: file,
    };

    render(<MeetingInput {...props} />);

    const button = screen.getByTestId('generate-button') as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });

  it('calls onGenerate when the generate button is clicked', () => {
    const props = {
      ...mockProps,
      textInput: 'Meeting notes',
    };

    render(<MeetingInput {...props} />);

    const button = screen.getByTestId('generate-button');
    fireEvent.click(button);

    expect(props.onGenerate).toHaveBeenCalled();
  });

  it('disables inputs when processing', () => {
    const props = {
      ...mockProps,
      textInput: 'Meeting notes',
      isProcessing: true,
    };

    render(<MeetingInput {...props} />);

    const textarea = screen.getByTestId('meeting-textarea') as HTMLTextAreaElement;
    const button = screen.getByTestId('generate-button') as HTMLButtonElement;

    expect(textarea.disabled).toBe(true);
    expect(button.disabled).toBe(true);
  });
});