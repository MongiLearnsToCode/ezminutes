import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from './FileUpload';

// Mock the Button and Card components from shadcn/ui
jest.mock('@/components/ui/button', () => ({
  Button: (props: any) => {
    const { children, onClick, ...rest } = props;
    return (
      <button onClick={onClick} {...rest}>
        {children}
      </button>
    );
  },
}));

jest.mock('@/components/ui/card', () => ({
  Card: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
  CardContent: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
}));

// Mock Lucide icons
jest.mock('lucide-react', () => ({
  Upload: () => <div data-testid="upload-icon" />,
  FileText: () => <div data-testid="file-text-icon" />,
  X: () => <div data-testid="x-icon" />,
}));

describe('FileUpload', () => {
  const mockOnFileUpload = jest.fn();
  const mockOnFileRemove = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the file upload component correctly', () => {
    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    expect(screen.getByText('Drag and drop your file here')).toBeInTheDocument();
    expect(screen.getByText('Supported formats: .txt, .docx (Max 5MB)')).toBeInTheDocument();
    expect(screen.getByText('Or select a file')).toBeInTheDocument();
  });

  it('shows uploaded file when provided', () => {
    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    Object.defineProperty(file, 'size', { value: 1024 });

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={file}
      />
    );

    expect(screen.getByText('test.txt')).toBeInTheDocument();
    expect(screen.getByText('1.00 KB')).toBeInTheDocument();
  });

  it('calls onFileUpload when a valid file is selected', () => {
    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');
    
    // Mock the files property
    Object.defineProperty(input, 'files', {
      value: [file],
    });

    fireEvent.change(input);

    expect(mockOnFileUpload).toHaveBeenCalledWith(file);
  });

  it('rejects files with unsupported types', () => {
    window.alert = jest.fn();

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByTestId('file-input');
    
    Object.defineProperty(input, 'files', {
      value: [file],
    });

    fireEvent.change(input);

    expect(window.alert).toHaveBeenCalledWith('Please upload a .txt or .docx file');
    expect(mockOnFileUpload).not.toHaveBeenCalled();
  });

  it('rejects files that exceed size limit', () => {
    window.alert = jest.fn();

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    // Create a file larger than 5MB
    const largeFile = new File([new ArrayBuffer(6 * 1024 * 1024)], 'large.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');
    
    Object.defineProperty(input, 'files', {
      value: [largeFile],
    });

    fireEvent.change(input);

    expect(window.alert).toHaveBeenCalledWith('File size exceeds 5MB limit');
    expect(mockOnFileUpload).not.toHaveBeenCalled();
  });

  it('calls onFileRemove when remove button is clicked', () => {
    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    Object.defineProperty(file, 'size', { value: 1024 });

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={file}
      />
    );

    const removeButton = screen.getByRole('button', { name: '' });
    fireEvent.click(removeButton);

    expect(mockOnFileRemove).toHaveBeenCalled();
  });
});