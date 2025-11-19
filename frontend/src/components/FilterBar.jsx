export const FilterBar = ({ locations, filterLocation, setFilterLocation }) => {
  const handleDropdownChange = (e) => {
    setFilterLocation(e.target.value);
  };

  const handleClearFilter = () => {
    setFilterLocation('');
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
      <h2 className="text-xl font-semibold text-gray-800 whitespace-nowrap">Filter Feed:</h2>
      <div className="w-full sm:w-2/3">
        <select
          value={filterLocation}
          onChange={handleDropdownChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm"
        >
          <option value="">Show All Locations (Sort by Newest)</option>
          {locations.map(location => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
      </div>
      <button
        onClick={handleClearFilter}
        disabled={!filterLocation}
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition duration-150 disabled:opacity-50"
      >
        Clear Filter
      </button>
    </div>
  );
};
