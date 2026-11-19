namespace PracticeWork1;

class Program
{
    static void Main(string[] args)
    {
        var wsp = new WSP([1, 2, 3, 4]);
        
        Console.WriteLine("Min: " + wsp.GetMinimum());
        Console.WriteLine("Max: " + wsp.GetMaximum());
        Console.WriteLine("Average: " + wsp.GetAverage());
        Console.WriteLine("Passed percent: " + wsp.PassedRate());
    }


    class WSP
    {
        public WSP(params int[] points)
        {
            _points = points.ToList();
        }

        public decimal PassedRate()
            => (decimal)_points.Where(p => p > 49).Count() / _points.Count;
        
        public decimal GetAverage()
            => (decimal)_points.Sum() / _points.Count;
        
        public int GetMaximum()
            => _points.Max();
        
        public int GetMinimum()
            => _points.Min();
        
        private List<int> _points = new List<int>();
    }
}