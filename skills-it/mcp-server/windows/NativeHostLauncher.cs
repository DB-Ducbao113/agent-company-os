using System;
using System.Diagnostics;
using System.IO;
using System.Threading.Tasks;

internal static class NativeHostLauncher
{
    private static string QuotePath(string path)
    {
        string trimmed = path.TrimEnd('\\');
        return "\"" + path + new string('\\', path.Length - trimmed.Length) + "\"";
    }

    private static void Relay(Stream from, Stream to)
    {
        byte[] buffer = new byte[64 * 1024];
        int count;
        while ((count = from.Read(buffer, 0, buffer.Length)) > 0)
        {
            to.Write(buffer, 0, count);
            to.Flush();
        }
    }

    private static int Main()
    {
        try
        {
            string directory = AppDomain.CurrentDomain.BaseDirectory;
            string[] settings = File.ReadAllLines(Path.Combine(directory, "bridge-settings.txt"));
            if (settings.Length != 3)
                throw new IOException("Invalid Skills IT bridge settings.");

            var start = new ProcessStartInfo(settings[0])
            {
                Arguments = "-u " + QuotePath(settings[1]) + " --store " + QuotePath(settings[2]),
                WorkingDirectory = directory,
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardInput = true,
                RedirectStandardOutput = true
            };
            using (Process child = Process.Start(start))
            {
                Task.Run(() =>
                {
                    try { Relay(Console.OpenStandardInput(), child.StandardInput.BaseStream); }
                    catch (IOException) { }
                    finally { child.StandardInput.Close(); }
                });
                Relay(child.StandardOutput.BaseStream, Console.OpenStandardOutput());
                child.WaitForExit();
                return child.ExitCode;
            }
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message);
            return 1;
        }
    }
}
